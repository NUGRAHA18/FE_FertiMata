// Halaman yang difoto untuk Panduan bergambar dan bagian-bagian yang diberi nomor.
// Teks penjelasan tiap nomor ada di src/lib/guide-visual.ts (id harus sama).
//
// Cara menemukan bagian di layar (dijalankan di browser):
//   { h2: "Judul" }        kartu/seksi yang judulnya <h2> persis ini
//   { text: "Teks" }       kartu (rounded-card) yang memuat teks persis ini; { regex: "peringatan" } untuk pola
//   { selector: "css" }    elemen langsung
//   { union: [ ... ] }     kotak yang melingkupi beberapa bagian sekaligus
// `hidden: true` = hanya diukur (batas potongan gambar), tidak diberi nomor.

export const pages = [
  {
    slug: "beranda",
    path: "/",
    // Satu halaman HP panjang dipotong jadi beberapa layar; tiap potongan berisi bagian dari `from` sampai `to`.
    parts: [
      { from: null, to: "manual" },
      { from: "tanaman", to: "drum" },
      { from: "perangkat", to: null },
    ],
    spots: [
      { id: "status", find: { union: [{ regex: "^Data (langsung|tersimpan|terputus)" }, { regex: "peringatan$" }] } },
      { id: "kondisi", find: { text: "Kelembapan udara" } },
      { id: "siram", find: { text: "Siram terjadwal" } },
      { id: "pupuk", find: { text: "Pupuk terjadwal" } },
      { id: "manual", find: { union: [{ text: "AKSI MANUAL" }, { text: "Pompa siram" }, { text: "Patroli kamera" }] } },
      { id: "tanaman", find: { h2: "Umur tanaman" } },
      { id: "angka-sensor", find: { union: [{ regex: "^Angka sensor$" }, { text: "Fosfor (P)" }, { text: "Kalium (K)" }] } },
      { id: "drum", find: { selector: 'section[aria-label="Drum pupuk"]' } },
      { id: "perangkat", find: { h2: "Perangkat" } },
      { id: "kamera", find: { h2: "Foto tanaman terbaru" } },
      { id: "aktivitas", find: { h2: "Baru saja terjadi" } },
      { id: "menu", find: { selector: "nav" } },
    ],
  },
  {
    slug: "sensor",
    path: "/sensors",
    parts: [{ from: null, to: "drum-akhir" }],
    spots: [
      { id: "cari", find: { selector: 'input[type="search"]' } },
      { id: "kelompok", find: { regex: "^Sensor udara & tanah greenhouse" } },
      { id: "kartu", find: { text: "Kelembapan tanah" } },
      { id: "drum", find: { regex: "^Kotak kendali drum pupuk" } },
      { id: "pelampung", find: { text: "Pelampung air drum" } },
      { id: "drum-akhir", hidden: true, find: { text: "Suhu larutan" } },
    ],
  },
  {
    slug: "jadwal-siram",
    path: "/jadwal-siram",
    parts: [
      { from: null, to: "pupuk" },
      { from: "riwayat-siram", to: null },
    ],
    spots: [
      { id: "ai", find: { text: "Layanan AI berjalan" } },
      { id: "lama-siram", find: { h2: "Lama siram" } },
      { id: "jam", find: { h2: "Jam siram" } },
      { id: "tambah", find: { text: "Tambah jam" } },
      { id: "pupuk", find: { h2: "Pupuk terjadwal" } },
      { id: "takaran", find: { text: "Takaran" } },
      { id: "riwayat-siram", find: { h2: "Riwayat siram" } },
      { id: "riwayat-pupuk", find: { h2: "Riwayat pupuk" } },
    ],
  },
  {
    slug: "kontrol",
    path: "/actuators",
    parts: [
      { from: null, to: "tombol" },
      { from: "panel", to: null },
    ],
    spots: [
      { id: "kereta", find: { regex: "^Di stasiun" } },
      { id: "denah", find: { selector: 'svg[aria-label^="Gambar rel"]' } },
      { id: "tombol", find: { union: [{ text: "Kembali ke awal" }, { text: "Hentikan" }] } },
      { id: "panel", find: { h2: "Panel saklar pompa & kamera" } },
      { id: "saklar", find: { text: "Pompa siram" } },
      { id: "drum", find: { h2: "Kotak kendali drum pupuk" } },
      { id: "servis", find: { text: "Servis kereta kamera (untuk teknisi)" } },
    ],
  },
  {
    slug: "kamera",
    path: "/ai",
    parts: [
      { from: null, to: "stasiun" },
      { from: "foto", to: null },
    ],
    spots: [
      { id: "ai", find: { regex: "^AI berjalan" } },
      { id: "stasiun", find: { h2: "Pilih stasiun" } },
      { id: "foto", find: { selector: 'img[src^="data:"]' } },
      { id: "periksa", find: { h2: "Periksa daun sekarang" } },
      { id: "keputusan", find: { h2: "Keputusan AI terakhir" } },
    ],
  },
  {
    slug: "peringatan",
    path: "/alerts",
    spots: [
      { id: "status", find: { union: [{ text: "Belum ditangani" }, { text: "Semua" }] } },
      { id: "tingkat", find: { union: [{ text: "Semua tingkat" }, { text: "Info" }] } },
      { id: "kartu", find: { text: "Listrik PLN padam, memakai baterai" } },
      { id: "tandai", find: { text: "Tandai sudah ditangani" } },
    ],
  },
  {
    slug: "tanaman",
    path: "/cultivation",
    spots: [
      { id: "umur", find: { h2: "Umur tanaman" } },
      { id: "ubah-semai", find: { text: "Ubah tanggal semai" } },
      { id: "daftar", find: { h2: "Tanaman" } },
      { id: "tambah", find: { text: "Tambah tanaman" } },
    ],
  },
  {
    slug: "perangkat",
    path: "/devices",
    spots: [
      { id: "ringkasan", find: { union: [{ text: "Semua perangkat" }, { text: "Belum pernah terhubung" }] } },
      { id: "terputus", find: { text: "Terputus" } },
      { id: "baris", find: { text: "Sensor udara & tanah greenhouse" } },
      { id: "kabar", find: { regex: "^kabar terakhir" } },
    ],
  },
  {
    slug: "akun",
    path: "/profile",
    parts: [
      { from: null, to: "notifikasi" },
      { from: "sandi", to: null },
    ],
    spots: [
      { id: "pengguna", find: { h2: "Pengguna" } },
      { id: "sesi", find: { h2: "Sesi" } },
      { id: "keluar", find: { text: "Keluar" } },
      { id: "notifikasi", find: { h2: "Notifikasi di HP ini" } },
      { id: "sandi", find: { h2: "Ganti kata sandi" } },
    ],
  },
  {
    slug: "pengaturan",
    path: "/settings",
    parts: [
      { from: null, to: "pengguna" },
      { from: "tampilan", to: null },
    ],
    spots: [
      { id: "tanaman", find: { h2: "Tanaman" } },
      { id: "dimatikan", find: { h2: "Sensor & perangkat yang dimatikan" } },
      { id: "pengguna", find: { h2: "Pengguna" } },
      { id: "tampilan", find: { h2: "Tampilan" } },
      { id: "petunjuk", find: { h2: "Petunjuk & tampilan sederhana" } },
      { id: "tentang", find: { h2: "Tentang" } },
    ],
  },
];
