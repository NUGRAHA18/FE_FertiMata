import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, signIn } from "@/test/utils";
import { BottomNav } from "./bottom-nav";

let path = "/";
vi.mock("next/navigation", () => ({ usePathname: () => path }));

/** Kapsul ikon sebuah menu: span berisi ikon di dalam tautan/tombol bernama itu. */
function capsule(name: RegExp) {
  return screen.getByRole(name.source === "Lainnya" ? "button" : "link", { name }).querySelector("span") as HTMLElement;
}

beforeEach(() => signIn());

describe("Bottom nav: hijau solid hanya untuk yang aktif", () => {
  it("di Beranda, Siram tidak solid (hanya bercincin) dan Beranda solid", () => {
    path = "/";
    renderWithProviders(<BottomNav />);
    expect(capsule(/Beranda/)).toHaveClass("bg-accent");
    expect(capsule(/Siram/)).not.toHaveClass("bg-accent");
    expect(capsule(/Siram/)).toHaveClass("ring-2");
  });

  it("di Siram, hanya Siram yang solid", () => {
    path = "/jadwal-siram";
    renderWithProviders(<BottomNav />);
    expect(capsule(/Siram/)).toHaveClass("bg-accent");
    expect(capsule(/Beranda/)).not.toHaveClass("bg-accent");
  });

  it("halaman dari menu Lainnya (Panduan) menyolidkan Lainnya, bukan Siram", () => {
    path = "/panduan";
    renderWithProviders(<BottomNav />);
    expect(capsule(/Lainnya/)).toHaveClass("bg-accent");
    expect(capsule(/Siram/)).not.toHaveClass("bg-accent");
  });
});
