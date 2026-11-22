/* Penilaian pH untuk petani. Rentang diambil dari penyuluhan pertanian, BUKAN dari backend; ganti di sini bila tim AI/agronom
 * memberi angka lain.
 *
 * pH TANAH melon: ideal 6,0–6,8 (Oklahoma State Univ. Extension, "Melon Production" HLA-6237; UMass Extension "Melons growing tips"
 * menyebut 6,2–6,8; Manitoba Agriculture 6,0–6,8). Di bawah 5,8 tanah perlu dikapur (OSU). Batas atas toleransi 7,0 mengikuti
 * kisaran umum tanaman labu-labuan (6,0–7,0).
 *
 * pH LARUTAN nutrisi: 5,5–6,5 untuk sebagian besar tanaman hidroponik (Univ. of Missouri Extension G6984; OSU Extension
 * "Electrical Conductivity and pH Guide for Hydroponics"). Ini rentang umum hidroponik, belum khusus melon.
 *
 * EC TANAH sengaja TIDAK dinilai: sumber yang ditemukan tidak sepakat soal ambangnya (nilai laporan beda jenis ukur, ECe vs EC curah). */

export type PhKind = "soil" | "solution";
export type PhStatus = { tone: "ok" | "warn" | "danger"; label: string };

const ranges: Record<PhKind, { min: number; max: number; softMin: number; softMax: number }> = {
  soil: { min: 6.0, max: 6.8, softMin: 5.8, softMax: 7.0 },
  solution: { min: 5.5, max: 6.5, softMin: 5.2, softMax: 6.8 },
};

/** Teks rentang ideal untuk ditampilkan, mis. "ideal 6,0–6,8". */
export function phRangeText(kind: PhKind): string {
  const { min, max } = ranges[kind];
  return `ideal ${min.toFixed(1).replace(".", ",")}–${max.toFixed(1).replace(".", ",")}`;
}

/** Null bila belum ada angka yang masuk akal (pH 0 = probe belum terbaca/belum dikalibrasi, bukan larutan sangat asam). */
export function phStatus(value: number | null | undefined, kind: PhKind): PhStatus | null {
  if (value == null || !Number.isFinite(value) || value <= 0 || value > 14) return null;
  const r = ranges[kind];
  if (value >= r.min && value <= r.max) return { tone: "ok", label: "pH sesuai" };
  if (value < r.min) return value >= r.softMin ? { tone: "warn", label: "Agak asam" } : { tone: "danger", label: "Terlalu asam" };
  return value <= r.softMax ? { tone: "warn", label: "Agak basa" } : { tone: "danger", label: "Terlalu basa" };
}
