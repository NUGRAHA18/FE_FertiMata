import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { json, renderWithProviders, signIn } from "@/test/utils";
import { FertilizationCard } from "./fertilization-card";

const schedule = {
  enabled: true, aiConfigured: true, aiReachable: true, aiError: null, aiScheduleId: 1, intervalDays: 7,
  lastFertilizedDate: null, lastFertilizedAt: null, nextDueDate: "2099-01-01", activeRun: null,
};
const dose = { mode: "AI", nitrogenMl: null, phosphorusMl: null, potassiumMl: null, updatedAt: null, updatedBy: null, pumps: [] };

function serve(mode: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      const u = String(url);
      if (u.includes("/api/irrigation/mode")) return mode ? json(200, mode) : json(404, { status: 404, error: "NOT_FOUND", message: "Endpoint not found" });
      if (u.includes("/api/fertilization/schedule")) return json(200, schedule);
      if (u.includes("/api/fertilization/dose")) return json(200, dose);
      if (u.includes("/api/fertilization/runs")) return json(200, { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, last: true });
      if (u.includes("/api/irrigation/schedules")) return json(200, []);
      return json(404, {});
    }),
  );
}
afterEach(() => vi.unstubAllGlobals());

describe("Kartu Pupuk terjadwal", () => {
  it("memakai nama baru dan takaran Dihitung AI", async () => {
    signIn();
    serve(null);
    renderWithProviders(<FertilizationCard />);
    expect(await screen.findByRole("heading", { name: "Pupuk terjadwal" })).toBeInTheDocument();
    expect(await screen.findByText("Dihitung AI")).toBeInTheDocument();
    expect(screen.queryByText(/Pupuk tertunda/)).not.toBeInTheDocument();
  });

  it("catatan netral bila pupuk tertunda karena hari tanpa siram", async () => {
    signIn();
    serve({ mode: "AI", aiReady: true, aiNotReadyCodes: [], fertilizationPostponedDays: 3 });
    renderWithProviders(<FertilizationCard />);
    expect(await screen.findByText("Pupuk tertunda 3 hari karena hari-hari itu tidak disiram.")).toBeInTheDocument();
  });

  it("hitungan 0 atau tidak ada: tidak ada catatan", async () => {
    signIn();
    serve({ mode: "AI", aiReady: true, aiNotReadyCodes: [], fertilizationPostponedDays: 0 });
    renderWithProviders(<FertilizationCard />);
    await screen.findByText("Dihitung AI");
    expect(screen.queryByText(/Pupuk tertunda/)).not.toBeInTheDocument();
  });
});
