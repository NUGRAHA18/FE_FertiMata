import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TrolleyScene25d, type TrolleySceneProps } from "./trolley-scene25d";

const base: TrolleySceneProps = { x: 1.5, panWest: false, moving: false, patrol: false, fault: false, selected: null, reduceMotion: true };

describe("Gambar rel 2.5D", () => {
  it("menggambar 10 stasiun bernomor dan label ujung rel", () => {
    const { container } = render(<TrolleyScene25d {...base} onSelect={() => {}} />);
    expect(screen.getAllByRole("button")).toHaveLength(10);
    expect(screen.getByRole("button", { name: "Stasiun 10" })).toBeInTheDocument();
    expect(container.textContent).toContain("Awal");
    expect(container.textContent).toContain("Utara");
    expect(container.textContent).toContain("Barat");
    expect(container.textContent).toContain("Timur");
  });

  it("mengetuk atau menekan Enter/Spasi pada stasiun memilihnya", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TrolleyScene25d {...base} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "Stasiun 3" }));
    expect(onSelect).toHaveBeenLastCalledWith(3);
    screen.getByRole("button", { name: "Stasiun 7" }).focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith(7);
    await user.keyboard(" ");
    expect(onSelect).toHaveBeenCalledTimes(3);
  });

  it("stasiun terpilih ditandai; tanpa onSelect (Pemantau) tidak ada tombol sama sekali", () => {
    const { rerender } = render(<TrolleyScene25d {...base} selected={4} onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "Stasiun 4" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Stasiun 5" })).toHaveAttribute("aria-pressed", "false");
    rerender(<TrolleyScene25d {...base} selected={4} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("posisi belum diketahui (x null) → kereta tidak digambar", () => {
    const { rerender } = render(<TrolleyScene25d {...base} />);
    expect(screen.getByTestId("trolley")).toBeInTheDocument();
    rerender(<TrolleyScene25d {...base} x={null} />);
    expect(screen.queryByTestId("trolley")).not.toBeInTheDocument();
  });

  it("arah kamera: barat bila dilaporkan barat, selain itu timur (posisi aman)", () => {
    const { rerender } = render(<TrolleyScene25d {...base} panWest />);
    expect(screen.getByTestId("trolley")).toHaveAttribute("data-pan", "barat");
    rerender(<TrolleyScene25d {...base} panWest={false} />);
    expect(screen.getByTestId("trolley")).toHaveAttribute("data-pan", "timur");
    rerender(<TrolleyScene25d {...base} panWest={null} />);
    expect(screen.getByTestId("trolley")).toHaveAttribute("data-pan", "timur");
  });

  it("lampu REC hanya saat patroli, dan kereta bergeser sesuai posisinya", () => {
    const { rerender } = render(<TrolleyScene25d {...base} />);
    expect(screen.queryByTestId("rec")).not.toBeInTheDocument();
    rerender(<TrolleyScene25d {...base} patrol />);
    expect(screen.getByTestId("rec")).toBeInTheDocument();
    const at = (x: number) => {
      rerender(<TrolleyScene25d {...base} x={x} />);
      return screen.getByTestId("trolley").getAttribute("style") ?? "";
    };
    expect(at(1)).not.toEqual(at(4));
  });
});
