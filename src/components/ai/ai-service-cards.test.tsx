import { screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { json, renderWithProviders, signIn } from "@/test/utils";
import { AiHistoryCard, AiRelevantStatus, AiServiceStatusCard, AiStatusChip, DetectNowCard } from "./ai-service-cards";

const status = (o: Record<string, unknown>) => ({ configured: true, reachable: true, message: "Running Melon AI System API", latencyMs: 22, checkedAt: "2026-11-02T16:00:55Z", ...o });

function serve(body: unknown) {
  const fetchMock = vi.fn((url: string) => (String(url).includes("/api/ai/status") ? json(200, body) : json(404, {})));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("status layanan AI", () => {
  it("berjalan: hijau, akibatnya untuk petani; teks mentah AI hanya di Detail sistem", async () => {
    signIn("VIEWER", "viewer");
    const fetchMock = serve(status({}));
    renderWithProviders(<AiServiceStatusCard />);
    expect(await screen.findByText("Layanan AI berjalan")).toBeInTheDocument();
    expect(screen.getByText("Takaran pupuk dihitung AI (kecuali Anda atur sendiri).")).toBeInTheDocument();
    const tech = screen.getByText("Running Melon AI System API");
    expect(tech.closest("details")).not.toBeNull();
    // Selalu lewat backend, tidak pernah ke port AI langsung.
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/ai\/status$/);
  });

  it("mati: siram tetap jalan, pemupukan ditunda", async () => {
    signIn();
    serve(status({ reachable: false, message: "Connection refused", latencyMs: null }));
    renderWithProviders(<AiServiceStatusCard />);
    expect(await screen.findByText("Layanan AI mati")).toBeInTheDocument();
    expect(screen.getByText(/pemupukan terjadwal ditunda sampai AI menyala lagi/)).toBeInTheDocument();
  });

  it("lencana: belum diatur (netral)", async () => {
    signIn();
    serve(status({ configured: false, reachable: false }));
    renderWithProviders(<AiStatusChip />);
    expect(await screen.findByText("AI belum diatur")).toBeInTheDocument();
  });

  it("belum diatur: riwayat tidak meminta ke AI dan tombol periksa nonaktif (bukan merah 'tidak menjawab')", async () => {
    signIn();
    const fetchMock = serve(status({ configured: false, reachable: false, message: "AI_SERVICE_URL is empty" }));
    renderWithProviders(
      <>
        <AiHistoryCard />
        <DetectNowCard />
      </>,
    );
    expect(await screen.findByText("Layanan AI belum diatur")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Periksa foto patroli terbaru/ })).toBeDisabled();
    expect(screen.queryByText(/tidak menjawab/)).toBeNull();
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes("/ai/history"))).toBe(false);
  });
});

describe("status AI di halaman Siram & pupuk", () => {
  const serveAll = (o: { ai: Record<string, unknown>; mode?: string | null; dose?: string }) => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        const u = String(url);
        if (u.includes("/api/ai/status")) return json(200, status(o.ai));
        if (u.includes("/api/irrigation/mode")) return o.mode ? json(200, { mode: o.mode, aiReady: true, aiNotReadyCodes: [] }) : json(404, { status: 404, error: "NOT_FOUND", message: "Endpoint not found" });
        if (u.includes("/api/fertilization/dose")) return json(200, { mode: o.dose ?? "AI", nitrogenMl: null, phosphorusMl: null, potassiumMl: null, updatedAt: null, updatedBy: null, pumps: [] });
        return json(404, {});
      }),
    );
  };

  it("takaran Dihitung AI: kartu status penuh", async () => {
    signIn();
    serveAll({ ai: {}, mode: "MANUAL", dose: "AI" });
    renderWithProviders(<AiRelevantStatus />);
    expect(await screen.findByText("Layanan AI berjalan")).toBeInTheDocument();
  });

  it("lama siram Dihitung AI (takaran Saya atur): kartu status penuh", async () => {
    signIn();
    serveAll({ ai: {}, mode: "AI", dose: "MANUAL" });
    renderWithProviders(<AiRelevantStatus />);
    expect(await screen.findByText("Layanan AI berjalan")).toBeInTheDocument();
  });

  it("keduanya Saya atur dan AI sehat: disembunyikan", async () => {
    signIn();
    serveAll({ ai: {}, mode: "MANUAL", dose: "MANUAL" });
    const { container } = renderWithProviders(<AiRelevantStatus />);
    await waitFor(() => expect(screen.queryByText("Layanan AI berjalan")).not.toBeInTheDocument());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
  });

  it("keduanya Saya atur tetapi AI mati: baris ringkas yang menegaskan siram tidak terpengaruh, detail tetap ada", async () => {
    signIn();
    serveAll({ ai: { reachable: false, message: "Connection refused" }, mode: null, dose: "MANUAL" });
    renderWithProviders(<AiRelevantStatus />);
    expect(await screen.findByText("Layanan AI mati")).toBeInTheDocument();
    expect(screen.getByText(/Siram tidak terpengaruh karena lama siram dan takaran pupuk Anda atur sendiri/)).toBeInTheDocument();
    expect(screen.getByText("Connection refused").closest("details")).not.toBeNull();
  });
});
