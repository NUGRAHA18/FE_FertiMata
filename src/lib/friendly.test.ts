import { describe, expect, it } from "vitest";
import { friendlyCode, friendlyText, stationLabel } from "./friendly";

describe("stationLabel", () => {
  it("ST-xx jadi Stasiun N, HOME jadi Posisi awal, kosong jadi strip", () => {
    expect(stationLabel("ST-03")).toBe("Stasiun 3");
    expect(stationLabel("ST-10")).toBe("Stasiun 10");
    expect(stationLabel("HOME")).toBe("Posisi awal");
    expect(stationLabel(null)).toBe("—");
    expect(stationLabel("X1")).toBe("X1");
  });
});

describe("friendlyCode", () => {
  it("memetakan kode yang dikenal", () => {
    expect(friendlyCode("TROLLEY-PATROL")).toBe("Kamera berkeliling");
    expect(friendlyCode("TROLLEY-GOTO")).toBe("Kereta kamera pindah stasiun");
    expect(friendlyCode("JETSON-01")).toBe("Komputer utama");
    expect(friendlyCode("PANEL-01")).toBe("Panel saklar");
    expect(friendlyCode("ssr_short")).toBe("Saklar daya korslet");
  });
  it("kode tak dikenal apa adanya, kosong jadi string kosong", () => {
    expect(friendlyCode("DIST-PUMP")).toBe("DIST-PUMP");
    expect(friendlyCode(null)).toBe("");
  });
  it("friendlyText mengganti kode di dalam kalimat", () => {
    expect(friendlyText("Perangkat JETSON-01 offline")).toBe("Perangkat Komputer utama offline");
    expect(friendlyText(undefined)).toBe("");
  });
});
