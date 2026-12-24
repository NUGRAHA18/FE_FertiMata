import { PicEc, PicNitrogen, PicPh, PicPhosphorus, PicPotassium, PicSoilMoisture, PicSoilTemp, type Picto } from "@/components/icons/pictos";

// Satu-satunya pemetaan metric key → kartu. Satuan selalu dari field `unit` pembacaan.

/** Rev A hanya punya satu sensor tanah; prefix `soil_a` dipertahankan agar riwayat lama tersambung. */
export const soilPrefix = "soil_a";

export type MetricCardDef = { suffix: string; label: string; icon: Picto };

/** Kartu metrik tanah; key = `${soilPrefix}.${suffix}`. */
export const soilMetricCards: MetricCardDef[] = [
  { suffix: "moisture", label: "Kelembapan tanah", icon: PicSoilMoisture },
  { suffix: "temperature", label: "Suhu tanah", icon: PicSoilTemp },
  { suffix: "ph", label: "Keasaman tanah (pH)", icon: PicPh },
  { suffix: "ec", label: "Kepekatan pupuk tanah (EC)", icon: PicEc },
  { suffix: "nitrogen", label: "Nitrogen (N)", icon: PicNitrogen },
  { suffix: "phosphorus", label: "Fosfor (P)", icon: PicPhosphorus },
  { suffix: "potassium", label: "Kalium (K)", icon: PicPotassium },
];

export function soilMetricKey(suffix: string) {
  return `${soilPrefix}.${suffix}`;
}

/** Kartu "Kondisi Greenhouse". */
export const conditionKeys = {
  airTemperature: "air.temperature",
  airHumidity: "air.humidity",
  illuminance: "light.illuminance",
};

/** Kartu tangki pupuk. */
export const tankKeys = {
  ec: "tank.ec",
  ph: "tank.ph",
  waterTemperature: "tank.water_temperature",
  /** 1 = air cukup; 0 = air rendah ATAU kabel putus → pompa siram, pompa pupuk & pengaduk diblokir. */
  floatLowOk: "tank.float_low_ok",
};

/** Kereta kamera: rel selatan (HOME) → utara (END), 0 = HOME, 1–10 = ST-01…ST-10 tiap 60 cm. */
export const trolleyLayout = {
  stationKey: "trolley.station",
  homeLimitKey: "trolley.home_limit",
  endLimitKey: "trolley.end_limit",
  stationCount: 10,
  stationSpacingCm: 60,
};

/** Aktuator virtual patroli kamera. */
export const patrolActuatorCode = "TROLLEY-PATROL";

/** Aktuator virtual pindah stasiun / kembali ke awal / hentikan (BE-1). */
export const trolleyGotoCode = "TROLLEY-GOTO";

/** Relay mentah R2 (jalan) dan R3 (arah, ON = utara). Hanya di bagian Servis; petani memakai kartu Kereta
 * kamera yang urutannya diamankan edge. */
export const trolleyServiceCodes = ["TROLLEY-RUN", "TROLLEY-DIR"] as const;

/** Relay R1 arah kamera (ON = barat, OFF = timur). */
export const cameraPanCode = "CAMERA-PAN";

/** Dikendalikan lewat kartu Kereta kamera, jadi tidak tampil sebagai kartu biasa di Kontrol. */
export const trolleyCardCodes: readonly string[] = [trolleyGotoCode, patrolActuatorCode];

/** Pompa yang dinyalakan jadwal siram; batas lama siram = maxRunSeconds-nya. */
export const irrigationPumpCode = "DIST-PUMP";

/** Satu kode = ubin switch; beberapa kode = ubin ringkasan. `label` kosong → nama katalog; kode yang tak
 * ada di katalog dilewati. */
export type DashboardActuatorDef = { codes: string[]; label?: string };

export const dashboardActuators: DashboardActuatorDef[] = [
  { codes: [irrigationPumpCode], label: "Pompa siram" },
  { codes: ["STIRRER"] },
  { codes: ["DOSING-N", "DOSING-P", "DOSING-K"], label: "Pompa pupuk" },
  { codes: [patrolActuatorCode] },
];
