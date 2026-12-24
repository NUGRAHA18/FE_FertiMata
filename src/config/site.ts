// Kosong = origin halaman (Caddy meneruskan /api & /ws), jadi tunnel maupun IP LAN jalan. Bawaan dev: :8080.
const devDefault = process.env.NODE_ENV === "production" ? "" : "http://localhost:8080";

export const productName = "FertiMata";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? productName,
  location: process.env.NEXT_PUBLIC_SITE_LOCATION ?? "",
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? devDefault).replace(/\/+$/, ""),
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? (devDefault ? "ws://localhost:8080/ws" : ""),
  timeZone: "Asia/Jakarta",
} as const;

export function apiOrigin(): string {
  return siteConfig.apiBaseUrl || window.location.origin;
}

/** URL WebSocket STOMP; bila `wsUrl` kosong memakai host halaman. Hanya dipanggil di browser. */
export function realtimeUrl(): string {
  if (siteConfig.wsUrl) return siteConfig.wsUrl;
  const scheme = window.location.protocol === "https:" ? "wss" : "ws";
  return `${scheme}://${window.location.host}/ws`;
}
