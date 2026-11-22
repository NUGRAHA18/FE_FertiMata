import { tankKeys, trolleyLayout } from "@/config/dashboard-layout";
import { formatReading } from "@/lib/format";

/* Cara menampilkan bacaan sensor ke petani. Angka mentah tidak selalu bermakna:
 * - Pelampung air drum mengirim 1/0 → "Air cukup" / "Air rendah".
 * - EC larutan 0 (tegangan kanal nol) bukan hasil ukur; probe belum tersambung atau belum diperiksa.
 *   Ditampilkan apa adanya sebagai "Belum terbaca" supaya jadi pengingat, bukan angka yang tampak sungguhan. */

export type ReadingLike = { value: number | null; textValue: string | null };

export type ReadingDisplay =
  /** Angka biasa; `text` sudah diformat, satuan ditampilkan terpisah. */
  | { kind: "value"; text: string | null }
  /** Kata pengganti angka (mis. "Air cukup"); tanpa satuan. */
  | { kind: "text"; text: string; tone: "ok" | "danger" | "neutral" }
  /** Sensor menjawab tetapi angkanya tidak bermakna; `hint` = apa yang perlu diperiksa. */
  | { kind: "unread"; text: string; hint: string };

/** EC larutan tidak mungkin tepat 0 (larutan pupuk selalu menghantar); 0 berarti tidak ada sinyal dari probe. */
export function isUnreadEc(r: ReadingLike | null | undefined): boolean {
  return r != null && r.value != null && r.value <= 0;
}

function floatIsOk(r: ReadingLike): boolean {
  const raw = r.value != null ? String(r.value) : (r.textValue ?? "").trim().toUpperCase();
  return raw === "1" || raw === "CLOSED" || raw === "TRUE";
}

/** Nilai 0/1 dari sakelar ujung rel: "Aktif" = kereta menyentuh sakelar itu. */
function isOn(r: ReadingLike): boolean {
  const raw = r.value != null ? String(r.value) : (r.textValue ?? "").trim().toUpperCase();
  return raw === "1" || raw === "ON" || raw === "TRUE" || raw === "CLOSED";
}

/** Posisi kereta kamera: 0 = posisi awal, 1–10 = nomor stasiun (sama dengan penomoran di halaman Kontrol). */
function stationText(r: ReadingLike): string | null {
  if (r.value == null || !Number.isFinite(r.value)) return null;
  const n = Math.round(r.value);
  return n <= 0 ? "Di posisi awal" : `Stasiun ${n}`;
}

/** Sensor teknis alat (listrik PLN, suhu komputer): bukan urusan petani, disembunyikan saat Mode sederhana. */
export function isTechnicalMetric(metricKey: string): boolean {
  return metricKey.startsWith("mains.") || metricKey.startsWith("jetson.");
}

export function describeReading(metricKey: string, r: ReadingLike | null | undefined): ReadingDisplay {
  if (r && (metricKey === trolleyLayout.homeLimitKey || metricKey === trolleyLayout.endLimitKey)) {
    return { kind: "text", text: isOn(r) ? "Aktif" : "Tidak aktif", tone: "neutral" };
  }
  if (r && metricKey === trolleyLayout.stationKey) {
    const t = stationText(r);
    if (t) return { kind: "text", text: t, tone: "neutral" };
  }
  if (r && metricKey === tankKeys.floatLowOk) {
    return floatIsOk(r) ? { kind: "text", text: "Air cukup", tone: "ok" } : { kind: "text", text: "Air rendah", tone: "danger" };
  }
  if (r && metricKey === tankKeys.ec && isUnreadEc(r)) {
    return { kind: "unread", text: "Belum terbaca", hint: "Periksa probe EC dan kabelnya." };
  }
  return { kind: "value", text: formatReading(r) };
}
