import { describe, expect, it } from "vitest";
import { phRangeText, phStatus } from "./ph-status";

describe("penilaian pH", () => {
  it("tanah: 6,0-6,8 sesuai; sedikit di luar agak; jauh terlalu", () => {
    expect(phStatus(6.4, "soil")).toEqual({ tone: "ok", label: "pH sesuai" });
    expect(phStatus(6.0, "soil")?.tone).toBe("ok");
    expect(phStatus(6.8, "soil")?.tone).toBe("ok");
    expect(phStatus(5.9, "soil")?.label).toBe("Agak asam");
    expect(phStatus(7.0, "soil")?.label).toBe("Agak basa");
    expect(phStatus(5.0, "soil")?.label).toBe("Terlalu asam");
    expect(phStatus(7.8, "soil")?.label).toBe("Terlalu basa");
  });
  it("larutan: 5,5-6,5 sesuai", () => {
    expect(phStatus(6.0, "solution")?.label).toBe("pH sesuai");
    expect(phStatus(7.5, "solution")?.label).toBe("Terlalu basa");
    expect(phStatus(5.3, "solution")?.label).toBe("Agak asam");
  });
  it("tanpa nilai, nol, atau di luar skala: tidak dinilai", () => {
    for (const v of [null, undefined, 0, -1, 15, Number.NaN]) expect(phStatus(v, "soil")).toBeNull();
  });
  it("teks rentang memakai koma", () => {
    expect(phRangeText("soil")).toBe("ideal 6,0–6,8");
    expect(phRangeText("solution")).toBe("ideal 5,5–6,5");
  });
});
