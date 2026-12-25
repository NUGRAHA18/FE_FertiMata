# FertiMata — Frontend

Versi 1.0.0 · Lisensi MIT

> Progressive web app for monitoring and controlling a melon greenhouse: sensors, pumps, camera, irrigation schedules, and alerts.

PWA untuk petani/operator greenhouse melon: memantau sensor, mengendalikan pompa & kamera, jadwal siram, dan peringatan.
Next.js 16 · TypeScript · Tailwind 4 · TanStack Query · STOMP · zod · Vitest.

## Menjalankan

```bash
cp .env.example .env.local   # URL backend, nama & lokasi situs
npm install
npm run dev                  # http://localhost:3000 (port wajib 3000: CORS backend)
```

Login backend profil `dev`: `operator` / `dev-operator-password`.

| Skrip | Fungsi |
|---|---|
| `npm run build` / `npm start` | build produksi (`standalone`, untuk Jetson) |
| `npm test` · `npm run typecheck` · `npm run lint` | test & pemeriksaan statis (di salinan baru, jalankan `npx next typegen` sebelum `typecheck`) |

## Struktur

```
src/app/(console)/   halaman konsol        src/lib/api/       klien HTTP, skema zod, endpoint, hook query
src/components/      kartu & UI primitif   src/lib/realtime/  STOMP → cache
src/config/          pemetaan metric key   src/app/globals.css  token tema terang & gelap
```

## Prinsip

- REST untuk data awal, WebSocket untuk perubahan; tanpa polling.
- Status aktuator = laporan alat (tanpa optimistic update), setiap perintah dikonfirmasi.
- Tidak mengarang data: yang tidak ada tampil "—".

## Sistem FertiMata

| Bagian | Repo |
|---|---|
| Frontend (PWA) | [FE_FertiMata](https://github.com/NUGRAHA18/FE_FertiMata) |
| Backend, pemilik kontrak MQTT | [BE_FertiMata](https://github.com/NUGRAHA18/BE_FertiMata) |
| Edge agent (Jetson) | [EDGE_FertiMata](https://github.com/NUGRAHA18/EDGE_FertiMata) |
| Layanan AI (tim AI) | Fertigation_Service (belum publik) |

Pakai versi yang sama (tag `v1.0.0`) untuk FE, BE, dan EDGE. Layanan AI dikelola terpisah oleh tim AI dan tidak termasuk lisensi repo ini.

## Tim

| Peran | Nama |
|---|---|
| Ketua | Prof. Dr. Ir. Shofwatul 'Uyun, S.T., M.Kom., IPM., ASEAN Eng. |
| Hardware | Radipta Basri Wijaya |
| Software | Agung Nugraha |
| AI | Moh Nurmanudin Choirunnizam |
| AI | Gahyaka Ararya Fairuz Rakha Febrila Putra |
| Dokumentasi | Zahra Zakila Anindha Rahmanti |

## Sitasi dan lisensi

Cara mengutip ada di [CITATION.cff](CITATION.cff). Kode berlisensi [MIT](LICENSE).
