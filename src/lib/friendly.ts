/* Kode mesin (perangkat, saklar virtual) → kata sehari-hari untuk petani.
 * Kode yang tidak dikenal dikembalikan apa adanya supaya informasinya tidak hilang. */

const known: Record<string, string> = {
  "JETSON-01": "Komputer utama",
  "PANEL-01": "Panel saklar",
  "TROLLEY-PATROL": "Kamera berkeliling",
  "TROLLEY-GOTO": "Kereta kamera pindah stasiun",
  "TROLLEY-RUN": "Motor kereta kamera",
  "TROLLEY-DIR": "Arah kereta kamera",
  "CAMERA-PAN": "Arah kamera",
  SSR_SHORT: "Saklar daya korslet",
};

export function friendlyCode(code: string | null | undefined): string {
  if (!code) return "";
  const key = code.trim();
  return known[key] ?? known[key.toUpperCase()] ?? key;
}

/** Kode stasiun dari backend ("ST-03", "HOME") → teks petani, sama dengan penomoran di halaman Kontrol:
 *  "Stasiun 3" dan "Posisi awal". Kode lain apa adanya; null → "—". */
export function stationLabel(code: string | null | undefined): string {
  if (!code) return "—";
  const c = code.trim().toUpperCase();
  if (c === "HOME") return "Posisi awal";
  const m = /^ST-0*(\d+)$/.exec(c);
  return m ? `Stasiun ${m[1]}` : code;
}

/** Ganti semua kode yang dikenal di dalam sebuah kalimat. */
export function friendlyText(text: string | null | undefined): string {
  if (!text) return "";
  return text.replace(/\b(?:JETSON-01|PANEL-01|TROLLEY-PATROL|TROLLEY-GOTO|TROLLEY-RUN|TROLLEY-DIR|CAMERA-PAN|SSR_SHORT)\b/g, (m) => known[m]);
}
