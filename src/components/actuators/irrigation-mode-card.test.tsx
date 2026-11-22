import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { json, renderWithProviders, signIn } from "@/test/utils";
import { IrrigationModeCard } from "./irrigation-mode-card";

const mode = (o: Record<string, unknown> = {}) => ({
  mode: "MANUAL", aiReady: true, aiNotReadyCodes: [], updatedAt: "2026-11-20T01:00:00Z", updatedBy: "operator", fertilizationPostponedDays: 0, ...o,
});

let state: Record<string, unknown>;
let fetchMock: ReturnType<typeof vi.fn>;
let putResponse: ((body: { mode: string }) => Promise<Response>) | null;

beforeEach(() => {
  localStorage.setItem("fertimata.simple-mode", "off"); // panel "Detail sistem" ikut diuji (bawaan aplikasi: mode sederhana nyala)
  state = mode();
  putResponse = null;
  fetchMock = vi.fn((url: string, init?: RequestInit) => {
    if (!String(url).includes("/api/irrigation/mode")) return json(404, {});
    if (init?.method === "PUT") {
      const body = JSON.parse(String(init.body)) as { mode: string };
      if (putResponse) return putResponse(body);
      state = { ...state, mode: body.mode, updatedBy: "operator" };
      return json(200, state);
    }
    return json(200, state);
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const puts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === "PUT");

describe("Kartu Lama siram", () => {
  it("operator: dua pilihan besar; memilih Dihitung AI lewat konfirmasi lalu PUT", async () => {
    signIn();
    const { user } = renderWithProviders(<IrrigationModeCard />);
    expect(await screen.findByRole("heading", { name: "Lama siram" })).toBeInTheDocument();
    const saya = screen.getByRole("radio", { name: /Saya atur/ });
    const ai = screen.getByRole("radio", { name: /Dihitung AI/ });
    expect(saya).toHaveAttribute("aria-checked", "true");
    expect(ai).toHaveAttribute("aria-checked", "false");

    await user.click(ai);
    // Belum mengubah apa pun sebelum dikonfirmasi.
    expect(puts()).toHaveLength(0);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/AI yang menentukan berapa lama pompa menyala/)).toBeInTheDocument();
    expect(within(dialog).getByText(/pupuk ikut ditunda/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Ya, pakai Dihitung AI" }));

    await waitFor(() => expect(puts()).toHaveLength(1));
    expect(JSON.parse(String(puts()[0][1].body))).toEqual({ mode: "AI" });
    await waitFor(() => expect(screen.getByRole("radio", { name: /Dihitung AI/ })).toHaveAttribute("aria-checked", "true"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Pupuk selalu ikut siram. Kalau hari ini tidak disiram, pupuk ikut ditunda.")).toBeInTheDocument();
  });

  it("kembali ke Saya atur: konfirmasi menjelaskan yang berubah", async () => {
    state = mode({ mode: "AI" });
    signIn();
    const { user } = renderWithProviders(<IrrigationModeCard />);
    await user.click(await screen.findByRole("radio", { name: /Saya atur/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/selama waktu yang Anda isi di jadwal/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Ya, pakai Saya atur" }));
    await waitFor(() => expect(JSON.parse(String(puts()[0][1].body))).toEqual({ mode: "MANUAL" }));
  });

  it("Pemantau hanya melihat: pilihan tidak bisa diubah, tanpa dialog", async () => {
    signIn("VIEWER", "pemantau");
    const { user } = renderWithProviders(<IrrigationModeCard />);
    const ai = await screen.findByRole("radio", { name: /Dihitung AI/ });
    expect(screen.getByText("Hanya Operator yang bisa mengubah pilihan ini.")).toBeInTheDocument();
    await user.click(ai);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(puts()).toHaveLength(0);
  });

  it.each([
    ["AI_NOT_CONFIGURED", "Layanan AI belum diatur"],
    ["AI_UNREACHABLE", "Layanan AI sedang tidak menjawab"],
    ["INPUTS_NOT_READY", "Belum tersedia: angka sensor yang dibutuhkan AI belum lengkap, misalnya sensor tanah"],
    ["KODE_BARU", "AI belum siap dipakai sekarang"],
  ])("aiReady=false (%s): Dihitung AI nonaktif dengan alasan petani", async (code, text) => {
    state = mode({ aiReady: false, aiNotReadyCodes: [code] });
    signIn();
    const { user } = renderWithProviders(<IrrigationModeCard />);
    const ai = await screen.findByRole("radio", { name: /Dihitung AI/ });
    expect(ai).toHaveAttribute("aria-disabled", "true");
    expect(within(ai).getByText(text)).toBeInTheDocument();
    await user.click(ai);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    // Kode mentah hanya di Detail sistem yang terlipat.
    expect(screen.getByText(new RegExp(`aiNotReadyCodes: ${code}`))).not.toBeVisible();
  });

  it("sedang mode AI tetapi AI belum siap: dijelaskan memakai lama isian", async () => {
    state = mode({ mode: "AI", aiReady: false, aiNotReadyCodes: ["AI_UNREACHABLE"] });
    signIn();
    renderWithProviders(<IrrigationModeCard />);
    expect(await screen.findByText("AI belum bisa dipakai sekarang, jadi siram memakai lama yang Anda isi.")).toBeInTheDocument();
  });

  it("409 AI_NOT_READY: pesan ramah, bukan galat mentah; pilihan tetap", async () => {
    putResponse = () =>
      json(409, { status: 409, error: "BUSINESS_RULE_VIOLATION", message: "Mode \"Dihitung AI\" belum bisa dipakai: AI_NOT_READY", details: { reason: "AI_NOT_READY", aiNotReadyCodes: ["INPUTS_NOT_READY"] }, path: "/api/irrigation/mode" });
    signIn();
    const { user } = renderWithProviders(<IrrigationModeCard />);
    await user.click(await screen.findByRole("radio", { name: /Dihitung AI/ }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Ya, pakai Dihitung AI" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Dihitung AI belum bisa dipakai sekarang.");
    expect(alert).not.toHaveTextContent(/AI_NOT_READY|INPUTS_NOT_READY/);
    expect(screen.getByRole("radio", { name: /Saya atur/ })).toHaveAttribute("aria-checked", "true");
  });

  it("backend belum punya /irrigation/mode (404): kartu tidak tampil dan tidak ada galat", async () => {
    fetchMock.mockImplementation(() => json(404, { status: 404, error: "NOT_FOUND", message: "Endpoint not found", path: "/api/irrigation/mode" }));
    signIn();
    const { container } = renderWithProviders(<IrrigationModeCard />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 50));
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("respons tak lengkap (backend beda versi) tetap terbaca: aiReady dianggap belum siap", async () => {
    state = { mode: "MANUAL" };
    signIn();
    renderWithProviders(<IrrigationModeCard />);
    const ai = await screen.findByRole("radio", { name: /Dihitung AI/ });
    expect(ai).toHaveAttribute("aria-disabled", "true");
  });
});
