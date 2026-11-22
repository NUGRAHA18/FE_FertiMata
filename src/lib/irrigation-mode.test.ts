import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api/client";
import { aiNotReadyReasons, durationSourceNote, modeErrorMessage } from "./irrigation-mode";

describe("alasan AI belum siap", () => {
  it("kode dikenal → kalimat petani; tak dikenal → netral; tanpa duplikat", () => {
    expect(aiNotReadyReasons(["AI_NOT_CONFIGURED"])).toEqual(["Layanan AI belum diatur"]);
    expect(aiNotReadyReasons(["AI_UNREACHABLE"])).toEqual(["Layanan AI sedang tidak menjawab"]);
    expect(aiNotReadyReasons(["INPUTS_NOT_READY"])[0]).toMatch(/^Belum tersedia: angka sensor yang dibutuhkan AI belum lengkap, misalnya sensor tanah$/);
    expect(aiNotReadyReasons(["X", "Y"])).toEqual(["AI belum siap dipakai sekarang"]);
    expect(aiNotReadyReasons([])).toEqual([]);
    expect(aiNotReadyReasons(undefined)).toEqual([]);
  });
});

describe("galat saat mengganti mode", () => {
  const err = (code: string, status = 409, details?: Record<string, unknown>) =>
    new ApiRequestError({ status, code, message: "AI is not ready: INPUTS_NOT_READY", details, path: "/api/irrigation/mode" });
  it("409 AI_NOT_READY → pesan ramah tanpa kode mentah", () => {
    const m = modeErrorMessage(err("AI_NOT_READY"), ["AI_UNREACHABLE"]);
    expect(m).toBe("Dihitung AI belum bisa dipakai sekarang. Layanan AI sedang tidak menjawab. Lama siram tetap seperti sebelumnya. Coba lagi nanti.");
    expect(modeErrorMessage(err("AI_NOT_READY"), [])).not.toMatch(/AI_NOT_READY|INPUTS/);
  });
  it("bentuk galat backend sebenarnya: BUSINESS_RULE_VIOLATION dengan details.reason AI_NOT_READY", () => {
    const real = err("BUSINESS_RULE_VIOLATION", 409, { reason: "AI_NOT_READY", aiNotReadyCodes: ["INPUTS_NOT_READY"] });
    expect(modeErrorMessage(real, ["INPUTS_NOT_READY"])).toMatch(/^Dihitung AI belum bisa dipakai sekarang\. Belum tersedia/);
    expect(modeErrorMessage(real, [])).not.toMatch(/AI_NOT_READY|INPUTS/);
  });
  it("409 lain (alasan berbeda) tidak dianggap AI belum siap", () => {
    expect(modeErrorMessage(err("BUSINESS_RULE_VIOLATION", 409, { reason: "LAIN" }))).toBe("AI is not ready: INPUTS_NOT_READY");
  });
  it("galat lain memakai pesan umum", () => {
    expect(modeErrorMessage(err("FORBIDDEN", 403))).toBe("AI is not ready: INPUTS_NOT_READY");
  });
});

describe("catatan sumber lama siram", () => {
  it("AI, cadangan, isian sendiri, data lama, dan nilai tak dikenal", () => {
    expect(durationSourceNote({ durationSource: "AI", aiDurationSeconds: 45, durationSeconds: 45 })).toBe("Lama dihitung AI: 45 dtk");
    expect(durationSourceNote({ durationSource: "AI", aiDurationSeconds: null, durationSeconds: 90 })).toBe("Lama dihitung AI: 1 mnt 30 dtk");
    expect(durationSourceNote({ durationSource: "FALLBACK", aiDurationSeconds: null, durationSeconds: 300 })).toBe("Memakai lama yang Anda isi karena AI tidak bisa menjawab");
    expect(durationSourceNote({ durationSource: "MANUAL", durationSeconds: 300 })).toBeNull();
    expect(durationSourceNote({ durationSource: null, durationSeconds: 300 })).toBeNull();
    expect(durationSourceNote({ durationSeconds: 300 })).toBeNull();
    expect(durationSourceNote({ durationSource: "BARU", durationSeconds: 300 })).toBeNull();
  });
});
