import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { remainingRunSeconds } from "@/components/actuators/actuator-card";
import { DurationInput, stepMinutes } from "@/components/ui/time-input";

describe("stepper durasi", () => {
  it("menambah dan mengurangi 1 menit, dibatasi 1 menit sampai batas pompa", () => {
    expect(stepMinutes(300, 1, null)).toBe("6");
    expect(stepMinutes(300, -1, null)).toBe("4");
    expect(stepMinutes(60, -1, null)).toBe("1");
    expect(stepMinutes(600, 1, 600)).toBe("10");
    expect(stepMinutes(null, 1, null)).toBe("1");
  });

  it("tombol + dan − mengubah isian dan berhenti di batas", async () => {
    function Host() {
      const [v, setV] = useState("5");
      return <DurationInput value={v} onChange={setV} max={360} />;
    }
    const user = userEvent.setup();
    render(<Host />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    await user.click(screen.getByRole("button", { name: "Tambah 1 menit" }));
    expect(input.value).toBe("6");
    expect(screen.getByRole("button", { name: "Tambah 1 menit" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Kurangi 1 menit" }));
    expect(input.value).toBe("5");
  });
});

describe("hitung mundur pompa", () => {
  const base = { currentState: "ON", stateUpdatedAt: "2026-11-22T10:00:00Z", maxRunSeconds: 300 };
  const t0 = Date.parse("2026-11-22T10:00:00Z");
  it("sisa dari batas pompa dikurangi lama menyala", () => {
    expect(remainingRunSeconds(base, t0 + 100_000)).toBe(200);
    expect(remainingRunSeconds(base, t0 + 400_000)).toBe(0);
  });
  it("null bila mati, tanpa batas, atau tanpa waktu", () => {
    expect(remainingRunSeconds({ ...base, currentState: "OFF" }, t0)).toBeNull();
    expect(remainingRunSeconds({ ...base, maxRunSeconds: null }, t0)).toBeNull();
    expect(remainingRunSeconds({ ...base, stateUpdatedAt: null }, t0)).toBeNull();
    expect(remainingRunSeconds(base, 0)).toBeNull();
  });
});
