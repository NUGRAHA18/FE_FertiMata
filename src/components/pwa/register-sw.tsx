"use client";

import { useEffect } from "react";
import { startInstallCapture } from "@/lib/pwa-install";

// Di dev, cache SW dimatikan (mengganggu HMR) tetapi SW tetap didaftarkan agar push bisa dicoba.
export function RegisterServiceWorker() {
  // Browser mengirim peristiwa pasang hanya sekali, jadi ditangkap di layout sejak halaman dibuka.
  useEffect(() => startInstallCapture(), []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const url = process.env.NODE_ENV === "production" ? "/sw.js" : "/sw.js?cache=off";
    navigator.serviceWorker.register(url, { scope: "/", updateViaCache: "none" }).catch(() => {
      // Aplikasi tetap berjalan tanpa service worker.
    });
  }, []);
  return null;
}
