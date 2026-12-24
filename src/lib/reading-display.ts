import { tankKeys, trolleyLayout } from "@/config/dashboard-layout";
import { formatReading } from "@/lib/format";

/* Cara menampilkan bacaan sensor ke petani:
 * - Pelampung drum 1/0 → "Air cukup" / "Air rendah".
 * - EC/pH larutan 0, atau sensor yang belum pernah mengirim angka → "Belum terbaca".
 * PWA tidak pernah mengarang angka pengganti. */

export type ReadingLike = { value: number | null; textValue: string | null };

export type ReadingDisplay =
  /** Angka terformat; satuan ditampilkan terpisah. */
  | { kind: "value"; text: string | null }
  /** Kata pengganti angka, tanpa satuan. */
  | { kind: "text"; text: string; tone: "ok" | "danger" | "neutral" }
  /** Angka tidak bermakna; `hint` = apa yang perlu diperiksa. */
  | { kind: "unread"; text: string; hint: string };

/** EC larutan pupuk tidak mungkin 0; berarti tidak ada sinyal dari probe. */
export function isUnreadEc(r: ReadingLike | null | undefined): boolean {
  return r != null && r.value != null && r.value <= 0;
}

function floatIsOk(r: ReadingLike): boolean {
  const raw = r.value != null ? String(r.value) : (r.textValue ?? "").trim().toUpperCase();
  return raw === "1" || raw === "CLOSED" || raw === "TRUE";
}

/** Sakelar ujung rel: aktif = kereta menyentuhnya. */
function isOn(r: ReadingLike): boolean {
  const raw = r.value != null ? String(r.value) : (r.textValue ?? "").trim().toUpperCase();
  return raw === "1" || raw === "ON" || raw === "TRUE" || raw === "CLOSED";
}

/** 0 = posisi awal, 1–10 = nomor stasiun. */
function stationText(r: ReadingLike): string | null {
  if (r.value == null || !Number.isFinite(r.value)) return null;
  const n = Math.round(r.value);
  return n <= 0 ? "Di posisi awal" : `Stasiun ${n}`;
}

/** Sensor teknis alat (listrik PLN, suhu komputer), disembunyikan di Mode sederhana. */
export function isTechnicalMetric(metricKey: string): boolean {
  return metricKey.startsWith("mains.") || metricKey.startsWith("jetson.");
}

/** pH 0 = probe belum tersambung/dikalibrasi; di atas 14 mustahil. */
function isUnreadPh(r: ReadingLike): boolean {
  return r.value != null && (r.value <= 0 || r.value > 14);
}

const UNREAD = "Belum terbaca";

/** Apa yang perlu diperiksa bila sensor belum mengirim angka. */
function unreadHint(metricKey: string): string {
  if (metricKey === tankKeys.ec || metricKey === tankKeys.ph) return "Modul pembaca EC/pH belum tersambung.";
  if (metricKey.startsWith("soil")) return "Sensor tanah belum dipasang atau belum tersambung.";
  return "Belum ada data dari sensor ini.";
}

export function describeReading(metricKey: string, r: ReadingLike | null | undefined): ReadingDisplay {
  if (!r || (r.value == null && !r.textValue)) return { kind: "unread", text: UNREAD, hint: unreadHint(metricKey) };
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
    return { kind: "unread", text: UNREAD, hint: "Periksa probe EC dan kabelnya." };
  }
  if (metricKey === tankKeys.ph && isUnreadPh(r)) {
    return { kind: "unread", text: UNREAD, hint: "Periksa probe pH dan kabelnya." };
  }
  return { kind: "value", text: formatReading(r) };
}
