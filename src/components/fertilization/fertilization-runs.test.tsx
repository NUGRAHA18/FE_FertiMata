import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { json, renderWithProviders, signIn } from "@/test/utils";
import { FertilizationRunsCard } from "./fertilization-runs";

const base = {
  irrigationScheduleId: 1, step: null, message: null, intervalDays: 7, aiNitrogenSeconds: null, aiPhosphorusSeconds: null, aiPotassiumSeconds: null,
  nitrogenSeconds: null, phosphorusSeconds: null, potassiumSeconds: null, stirrerSeconds: null, stirrerCommandUid: null, nitrogenCommandUid: null,
  phosphorusCommandUid: null, potassiumCommandUid: null, startedAt: null, finishedAt: null, createdAt: null,
};
const rows = [
  { ...base, id: 2, runDate: "2026-11-20", status: "SKIPPED", reasonCode: "POSTPONED_NO_WATER" },
  { ...base, id: 1, runDate: "2026-11-13", status: "SKIPPED", reasonCode: "KODE_BARU_DARI_BACKEND" },
];

afterEach(() => vi.unstubAllGlobals());

describe("Riwayat pupuk", () => {
  it("POSTPONED_NO_WATER → ditunda (netral); kode tak dikenal → teks cadangan", async () => {
    vi.stubGlobal("fetch", vi.fn(() => json(200, { content: rows, page: 0, size: 10, totalElements: 2, totalPages: 1, last: true })));
    signIn();
    renderWithProviders(<FertilizationRunsCard />);
    expect(await screen.findByText("Ditunda: hari ini tidak disiram")).toBeInTheDocument();
    expect(screen.getByText("Ditunda")).toBeInTheDocument();
    expect(screen.getByText("Pupuk selalu ikut siram. Kalau hari ini tidak disiram, pupuk ikut ditunda.")).toBeInTheDocument();
    expect(screen.getByText("Belum dipupuk: alasan lain (lihat Detail sistem)")).toBeInTheDocument();
  });
});
