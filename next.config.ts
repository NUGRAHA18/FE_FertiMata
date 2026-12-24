import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bundle mandiri yang ramping untuk Jetson.
  output: "standalone",
  poweredByHeader: false,
  images: { unoptimized: true },
  // Kiri bawah dipakai tombol Profil di rail navigasi.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
