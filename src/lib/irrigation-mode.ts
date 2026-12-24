import { ApiRequestError, errorMessage } from "@/lib/api/client";
import type { IrrigationRun } from "@/lib/api/types";
import { formatDuration } from "@/lib/format";

/* Mode lama siram: "Saya atur" (MANUAL) atau "Dihitung AI" (AI). AI hanya menentukan LAMA; isian petani
 * jadi cadangan bila AI tidak menjawab. */

export const modeLabel = { MANUAL: "Saya atur", AI: "Dihitung AI" } as const;

const notReadyText: Record<string, string> = {
  AI_NOT_CONFIGURED: "Layanan AI belum diatur",
  AI_UNREACHABLE: "Layanan AI sedang tidak menjawab",
  INPUTS_NOT_READY: "Belum tersedia: angka sensor yang dibutuhkan AI belum lengkap, misalnya sensor tanah",
};
const NOT_READY_FALLBACK = "AI belum siap dipakai sekarang";

/** Alasan "Dihitung AI" belum bisa dipilih, satu kalimat per kode; kode tak dikenal → kalimat netral. */
export function aiNotReadyReasons(codes: string[] | null | undefined): string[] {
  const out = (codes ?? []).map((c) => notReadyText[c] ?? NOT_READY_FALLBACK);
  return [...new Set(out)];
}

/** AI belum siap: 409 BUSINESS_RULE_VIOLATION dengan details.reason = "AI_NOT_READY" (atau langsung di
 * `code`). */
export function isAiNotReady(e: unknown): boolean {
  return e instanceof ApiRequestError && e.status === 409 && (e.code === "AI_NOT_READY" || e.details?.reason === "AI_NOT_READY");
}

/** Pesan ramah untuk galat saat mengganti mode. */
export function modeErrorMessage(e: unknown, codes?: string[] | null): string {
  if (isAiNotReady(e)) {
    const why = aiNotReadyReasons(codes)[0];
    return `Dihitung AI belum bisa dipakai sekarang.${why ? ` ${why}.` : ""} Lama siram tetap seperti sebelumnya. Coba lagi nanti.`;
  }
  return errorMessage(e);
}

type SourceRun = Pick<IrrigationRun, "durationSource" | "aiDurationSeconds" | "durationSeconds">;

/** Catatan asal lama siram untuk Riwayat siram; null bila isian sendiri atau tidak dikenal. */
export function durationSourceNote(run: SourceRun): string | null {
  switch (run.durationSource) {
    case "AI": {
      const s = run.aiDurationSeconds ?? run.durationSeconds;
      return s != null ? `Lama dihitung AI: ${formatDuration(s)}` : "Lama dihitung AI";
    }
    case "FALLBACK":
      return "Memakai lama yang Anda isi karena AI tidak bisa menjawab";
    default:
      return null;
  }
}
