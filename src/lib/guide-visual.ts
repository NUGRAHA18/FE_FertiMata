import beranda from "./guide-visual/beranda.generated.json";
import jadwalSiram from "./guide-visual/jadwal-siram.generated.json";
import sensor from "./guide-visual/sensor.generated.json";
import pengaturan from "./guide-visual/pengaturan.generated.json";
import akun from "./guide-visual/akun.generated.json";
import perangkat from "./guide-visual/perangkat.generated.json";
import tanaman from "./guide-visual/tanaman.generated.json";
import peringatan from "./guide-visual/peringatan.generated.json";
import kontrol from "./guide-visual/kontrol.generated.json";
import kamera from "./guide-visual/kamera.generated.json";

/* Panduan bergambar: tangkapan layar tampilan HP dengan nomor di tiap bagian, lalu satu-dua kalimat penjelasan.
 * Gambar dan posisi nomor DIHASILKAN skrip (scripts/panduan, `npm run panduan:shots`) dari aplikasi yang
 * berjalan dengan data contoh; di sini hanya teksnya. `id` harus sama dengan scripts/panduan/pages.mjs.
 * Bahasa untuk petani: pendek, tanpa istilah teknis; angka dan tombol memakai tulisan persis seperti di layar. */

export type VisualSpot = { id: string; n: number; x: number; y: number; w: number; h: number };
export type VisualPart = { image: string; width: number; height: number; spots: VisualSpot[] };
export type VisualItem = { title: string; text: string; link?: { href: string; label: string } };
export type VisualGuide = {
  slug: string;
  /** Nama layar untuk teks alternatif gambar. */
  screen: string;
  parts: VisualPart[];
  items: Record<string, VisualItem>;
};

const berandaItems: Record<string, VisualItem> = {
  status: {
    title: "Status dan peringatan",
    text: "Hijau \"Data langsung\" berarti angka di layar terbaru. Angka di sebelahnya adalah jumlah peringatan; ketuk untuk membacanya.",
    link: { href: "/alerts", label: "Buka Peringatan" },
  },
  kondisi: {
    title: "Kondisi greenhouse",
    text: "Suhu, kelembapan udara, dan cahaya di dalam greenhouse. \"Posisi kamera\" menunjukkan di stasiun mana kereta kamera berhenti.",
  },
  siram: {
    title: "Siram terjadwal",
    text: "Pompa siram menyala sendiri pada jam yang Anda isi. Geser saklarnya untuk menghidupkan atau mematikan semua jam siram.",
    link: { href: "/jadwal-siram", label: "Atur jam siram" },
  },
  pupuk: {
    title: "Pupuk terjadwal",
    text: "Pada hari pupuk, pupuk N, P, K dituang ke drum sebelum jam siram pertama. Takarannya Anda atur sendiri atau dihitung AI.",
  },
  manual: {
    title: "Aksi manual",
    text: "Nyalakan atau matikan pompa sekarang tanpa menunggu jadwal. Aturan keselamatan tetap berlaku, jadi kadang tombol ditolak, misalnya saat air drum rendah.",
    link: { href: "/actuators", label: "Buka Kontrol" },
  },
  tanaman: {
    title: "Umur tanaman",
    text: "Hari sejak semai dan fase tumbuh sekarang. Target kepekatan pupuk mengikuti fase ini.",
    link: { href: "/cultivation", label: "Buka Tanaman" },
  },
  "angka-sensor": {
    title: "Angka sensor",
    text: "Kartu pertama: berapa perangkat yang terhubung. Kartu lainnya: angka dari tanah (kelembapan, suhu, keasaman, kepekatan, N, P, K). Tanda \"—\" berarti sensornya belum mengirim angka.",
    link: { href: "/sensors", label: "Buka Sensor" },
  },
  drum: {
    title: "Drum pupuk",
    text: "Kepekatan (EC) dibanding target fase tanam, keasaman (pH), dan suhu larutan. \"Air drum cukup\" berarti pompa boleh menyala; kalau \"rendah\", isi air dulu.",
  },
  perangkat: {
    title: "Perangkat",
    text: "Alat-alat yang terhubung ke sistem. \"Terhubung\" berarti normal; kalau tidak, periksa daya dan kabelnya.",
    link: { href: "/devices", label: "Buka Perangkat" },
  },
  kamera: {
    title: "Foto tanaman terbaru",
    text: "Foto terakhir dari kamera dan hasil pemeriksaan daun oleh AI. \"Patroli sekarang\" menyuruh kamera berkeliling memotret.",
    link: { href: "/ai", label: "Buka Kamera" },
  },
  aktivitas: {
    title: "Baru saja terjadi",
    text: "Catatan singkat: pompa dinyalakan atau dimatikan, dan peringatan terbaru. Ketuk satu baris untuk rinciannya.",
  },
  menu: {
    title: "Menu bawah",
    text: "Untuk pindah halaman: Beranda, Sensor, Siram, Kontrol, dan Lainnya (Kamera, Peringatan, Tanaman, Pengaturan, Panduan).",
  },
};

const sensorItems: Record<string, VisualItem> = {
  cari: { title: "Cari sensor", text: "Ketik nama sensor, misalnya \"tanah\" atau \"drum\", untuk mempersempit daftar." },
  kelompok: { title: "Kelompok sensor", text: "Sensor dikelompokkan menurut alat tempat sambungannya, misalnya sensor udara & tanah atau kotak kendali drum pupuk." },
  kartu: { title: "Kartu sensor", text: "Satu kartu = satu sensor: nama, angka terakhir, dan kapan diperbarui. Tanda \"—\" berarti belum ada angka; \"Belum terbaca\" berarti angkanya belum bisa dipercaya. Ketuk kartu untuk melihat grafiknya." },
  drum: { title: "Kotak kendali drum pupuk", text: "Sensor di drum pupuk: pelampung air, kepekatan (EC), keasaman (pH), dan suhu larutan." },
  pelampung: { title: "Pelampung air drum", text: "\"Air cukup\" berarti drum masih terisi. Kalau \"Air rendah\", pompa air utama, pompa pupuk, dan pengaduk tidak bisa dinyalakan sampai drum diisi." },
};

const siramItems: Record<string, VisualItem> = {
  ai: { title: "Layanan AI", text: "Menunjukkan apakah layanan AI hidup. Siram tetap jalan sesuai jam walau AI mati; pupuk dengan takaran AI baru jalan bila AI hidup." },
  "lama-siram": {
    title: "Lama siram",
    text: "Pilih siapa yang menentukan lama siram: \"Saya atur\" (sesuai jadwal yang Anda isi) atau \"Dihitung AI\" (jam tetap, lama dihitung AI). \"Dihitung AI\" baru bisa dipilih bila AI siap; kalau AI tidak bisa menjawab, dipakai lama yang Anda isi.",
  },
  jam: { title: "Jam siram", text: "Jam siram setiap hari. Pompa menyala selama waktu yang tertulis (atau lama cadangan bila memakai \"Dihitung AI\"). Geser saklar untuk menghidupkan atau mematikan satu jam; pensil untuk mengubah, tempat sampah untuk menghapus." },
  tambah: { title: "Tambah jam", text: "Tambahkan jam siram baru dan isi berapa lama pompa menyala." },
  pupuk: { title: "Pupuk terjadwal", text: "Pada hari pupuk, sebelum jam siram pertama, pupuk N, P, K dituang ke drum lalu diaduk. Atur setiap berapa hari lewat \"Ubah jarak hari\". Kalau hari itu tidak disiram, pupuk ikut ditunda. \"Hentikan pupuk terjadwal\" menghentikan pemupukan; siram tetap jalan." },
  takaran: { title: "Takaran", text: "\"Dihitung AI\": takaran dihitung AI. Atau \"Saya atur\": isi sendiri dalam mililiter lewat \"Ubah takaran\"." },
  "riwayat-siram": { title: "Riwayat siram", text: "Satu catatan tiap jam siram: disiram (dengan lama dari Anda atau dari AI), dilewati (misalnya air drum rendah atau AI menilai tanah belum perlu disiram), gagal, atau terlewat." },
  "riwayat-pupuk": { title: "Riwayat pupuk", text: "Hasil tiap pemupukan dan takaran tiap pompa: lama menyala untuk N, P, dan K. Bila hari itu tidak disiram, tertulis \"Ditunda\"." },
};

const kontrolItems: Record<string, VisualItem> = {
  kereta: { title: "Posisi kereta kamera", text: "Di stasiun mana kereta kamera berhenti, dan ke arah mana kamera menghadap (timur atau barat)." },
  denah: { title: "Denah rel", text: "Ketuk nomor stasiun untuk memilihnya, lalu tekan \"Pindah ke stasiun\" untuk memindahkan kereta ke sana." },
  tombol: { title: "Tombol kereta", text: "\"Kembali ke awal\", \"Patroli sekarang\" (kereta berkeliling memotret), dan \"Hentikan\" untuk berhenti seketika." },
  panel: { title: "Panel saklar pompa & kamera", text: "Saklar untuk pompa siram dan arah kamera. Geser untuk menyalakan. Pompa punya batas \"paling lama\" supaya tidak menyala terus." },
  saklar: { title: "Satu saklar", text: "Ketuk namanya untuk rincian dan riwayat perintah. Di bawahnya tertulis Mati atau Menyala dan sejak kapan." },
  drum: { title: "Kotak kendali drum pupuk", text: "Pompa pupuk N, P, K, daya papan EC, dan pengaduk. Tidak bisa dinyalakan saat air drum rendah." },
  servis: { title: "Servis kereta kamera", text: "Untuk teknisi. Petani tidak perlu membukanya." },
};

const kameraItems: Record<string, VisualItem> = {
  ai: { title: "Status AI", text: "\"AI berjalan\" berarti pemeriksaan daun bisa dilakukan." },
  stasiun: { title: "Pilih stasiun", text: "Denah rel dari atas. Ketuk titik stasiun untuk melihat foto dari tempat itu saja. Ada juga pilihan stasiun dan hasil pemeriksaan." },
  foto: { title: "Foto dan hasil AI", text: "Tiap foto menunjukkan stasiun, kapan diambil, dan hasil pemeriksaan daun dalam persen: sehat atau kekurangan N, P, atau K." },
  periksa: { title: "Periksa daun sekarang", text: "Minta AI memeriksa sekarang: pilih Kekurangan nutrisi atau Penyakit, lalu foto patroli terbaru atau foto Anda sendiri." },
  keputusan: { title: "Keputusan AI terakhir", text: "Catatan dari layanan AI. Keputusan bisa tercatat walau pompa tidak jadi menyala, misalnya ditolak demi keamanan." },
};

const peringatanItems: Record<string, VisualItem> = {
  status: { title: "Penyaring status", text: "Belum ditangani, Sudah ditangani, atau Semua. Mulai dari \"Belum ditangani\"." },
  tingkat: { title: "Penyaring tingkat", text: "Darurat (perlu tindakan segera), Perlu perhatian, dan Info (sekadar kabar)." },
  kartu: { title: "Satu peringatan", text: "Judul, tingkat, kapan terjadi, dan penjelasannya. Tombol \"Perangkat …\" membuka alat yang bersangkutan." },
  tandai: { title: "Tandai sudah ditangani", text: "Tekan setelah masalahnya Anda atasi atau Anda sudah membacanya, supaya hilang dari \"Belum ditangani\"." },
};

const tanamanItems: Record<string, VisualItem> = {
  umur: { title: "Umur tanaman", text: "Hari ke berapa sejak semai dan fase tumbuh sekarang. Fase menentukan target kepekatan pupuk." },
  "ubah-semai": { title: "Ubah tanggal semai", text: "Betulkan tanggal bila salah isi; umur dan fase ikut berubah. Hanya untuk Operator." },
  daftar: { title: "Daftar tanaman", text: "Tanaman yang tercatat di kebun." },
  tambah: { title: "Tambah tanaman", text: "Catat tanaman baru beserta tanggal semainya. Hanya untuk Operator." },
};

const perangkatItems: Record<string, VisualItem> = {
  ringkasan: { title: "Ringkasan perangkat", text: "Berapa perangkat yang ada, yang terhubung, yang terputus, dan yang belum pernah terhubung." },
  terputus: { title: "Terputus", text: "Angka lebih dari 0 berarti ada perangkat yang berhenti mengirim kabar. Periksa daya dan kabelnya." },
  baris: { title: "Satu perangkat", text: "Nama, jenis, dan statusnya. Ketuk untuk melihat sensor, saklar, dan riwayatnya." },
  kabar: { title: "Kabar terakhir", text: "Kapan perangkat terakhir mengirim kabar. Kalau sudah lama, kemungkinan perangkat mati atau kabelnya lepas." },
};

const akunItems: Record<string, VisualItem> = {
  pengguna: { title: "Akun Anda", text: "Nama, nama pengguna, peran (Operator atau Pemantau), dan status akun." },
  sesi: { title: "Sesi", text: "Sampai kapan Anda tetap masuk di HP atau komputer ini. Diperpanjang otomatis selama aplikasi dipakai." },
  keluar: { title: "Keluar", text: "Mengakhiri sesi di HP ini. Di sebelahnya ada pintasan ke Pengaturan, dan \"Kelola pengguna\" (khusus Operator)." },
  notifikasi: { title: "Notifikasi di HP ini", text: "Nyalakan supaya peringatan darurat sampai ke HP walau aplikasi ditutup. Butuh alamat https dan izin dari browser." },
  sandi: { title: "Ganti kata sandi", text: "Isi kata sandi sekarang, lalu kata sandi baru (minimal 8 karakter) dua kali." },
};

const pengaturanItems: Record<string, VisualItem> = {
  tanaman: { title: "Tanaman", text: "Pintasan ke halaman Tanaman: umur, fase, dan tanggal semai." },
  dimatikan: { title: "Sensor & perangkat yang dimatikan", text: "Daftar yang sengaja dimatikan; tidak tampil di halaman lain. Nyalakan lagi lewat halaman masing-masing. Hanya untuk Operator." },
  pengguna: { title: "Pengguna", text: "Tambah akun untuk petani atau operator lain, atur perannya, dan atur ulang kata sandi. Hanya untuk Operator." },
  tampilan: { title: "Tampilan", text: "Pilih Terang, Gelap, atau Ikuti sistem. Pilihan ini disimpan di HP atau komputer ini saja." },
  petunjuk: { title: "Petunjuk & tampilan sederhana", text: "Buka lagi petunjuk singkat. \"Mode sederhana\" menyembunyikan panel \"Detail sistem\" yang berisi data teknis untuk teknisi." },
  tentang: { title: "Tentang", text: "Nama aplikasi, lokasi, status data langsung, dan zona waktu. Rincian teknis ada di Detail sistem." },
};

const visualGuides: Record<string, VisualGuide> = {
  beranda: { slug: "beranda", screen: "Beranda", parts: beranda.parts, items: berandaItems },
  sensor: { slug: "sensor", screen: "Sensor", parts: sensor.parts, items: sensorItems },
  "jadwal-siram": { slug: "jadwal-siram", screen: "Siram & pupuk", parts: jadwalSiram.parts, items: siramItems },
  kontrol: { slug: "kontrol", screen: "Kontrol", parts: kontrol.parts, items: kontrolItems },
  kamera: { slug: "kamera", screen: "Kamera", parts: kamera.parts, items: kameraItems },
  peringatan: { slug: "peringatan", screen: "Peringatan", parts: peringatan.parts, items: peringatanItems },
  tanaman: { slug: "tanaman", screen: "Tanaman", parts: tanaman.parts, items: tanamanItems },
  perangkat: { slug: "perangkat", screen: "Perangkat", parts: perangkat.parts, items: perangkatItems },
  akun: { slug: "akun", screen: "Akun", parts: akun.parts, items: akunItems },
  pengaturan: { slug: "pengaturan", screen: "Pengaturan", parts: pengaturan.parts, items: pengaturanItems },
};

/** Panduan bergambar untuk bagian Panduan dengan id ini, atau undefined bila belum dibuat. */
export function visualGuideFor(sectionId: string): VisualGuide | undefined {
  return visualGuides[sectionId];
}

export const allVisualGuides: readonly VisualGuide[] = Object.values(visualGuides);
