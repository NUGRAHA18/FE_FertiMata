import { describe, expect, it } from "vitest";
import { describeReading, isTechnicalMetric, isUnreadEc } from "./reading-display";

const num = (value: number) => ({ value, textValue: null });

describe("describeReading", () => {
  it("pelampung: 1 → Air cukup, 0 → Air rendah, teks CLOSED dianggap cukup", () => {
    expect(describeReading("tank.float_low_ok", num(1))).toEqual({ kind: "text", text: "Air cukup", tone: "ok" });
    expect(describeReading("tank.float_low_ok", num(0))).toEqual({ kind: "text", text: "Air rendah", tone: "danger" });
    expect(describeReading("tank.float_low_ok", { value: null, textValue: "closed" })).toMatchObject({ text: "Air cukup" });
  });

  it("tanpa bacaan → Belum terbaca, dengan petunjuk sesuai sensornya (tidak ada angka karangan)", () => {
    expect(describeReading("tank.float_low_ok", null)).toMatchObject({ kind: "unread", text: "Belum terbaca" });
    expect(describeReading("soil_a.ph", undefined)).toEqual({
      kind: "unread",
      text: "Belum terbaca",
      hint: "Sensor tanah belum dipasang atau belum tersambung.",
    });
    expect(describeReading("tank.ph", null)).toMatchObject({ kind: "unread", hint: "Modul pembaca EC/pH belum tersambung." });
    expect(describeReading("air.temperature", { value: null, textValue: null })).toMatchObject({ kind: "unread" });
  });

  it("pH larutan 0 atau di atas 14 → Belum terbaca; pH wajar tetap angka", () => {
    expect(describeReading("tank.ph", num(0))).toMatchObject({ kind: "unread", hint: "Periksa probe pH dan kabelnya." });
    expect(describeReading("tank.ph", num(15))).toMatchObject({ kind: "unread" });
    expect(describeReading("tank.ph", num(6.1))).toEqual({ kind: "value", text: "6,1" });
  });

  it("EC 0 → Belum terbaca dengan petunjuk; EC bernilai tetap angka", () => {
    expect(describeReading("tank.ec", num(0))).toMatchObject({ kind: "unread", text: "Belum terbaca" });
    expect(describeReading("tank.ec", num(1.82))).toEqual({ kind: "value", text: "1,82" });
  });

  it("metrik lain tidak diubah, termasuk nilai 0 (mis. cahaya 0 lux di malam hari)", () => {
    expect(describeReading("light.illuminance", num(0))).toEqual({ kind: "value", text: "0" });
    expect(describeReading("soil_a.ec", num(0))).toEqual({ kind: "value", text: "0" });
  });
});

describe("rel kereta kamera", () => {
  it("sakelar ujung rel 0/1 → Tidak aktif/Aktif", () => {
    expect(describeReading("trolley.home_limit", num(1))).toEqual({ kind: "text", text: "Aktif", tone: "neutral" });
    expect(describeReading("trolley.end_limit", num(0))).toEqual({ kind: "text", text: "Tidak aktif", tone: "neutral" });
  });
  it("posisi kereta: 0 → Di posisi awal, N → Stasiun N", () => {
    expect(describeReading("trolley.station", num(0))).toMatchObject({ text: "Di posisi awal" });
    expect(describeReading("trolley.station", num(4))).toMatchObject({ text: "Stasiun 4" });
    expect(describeReading("trolley.station", null)).toMatchObject({ kind: "unread" });
  });
});

describe("isTechnicalMetric", () => {
  it("listrik PLN dan suhu komputer teknis; sensor kebun tidak", () => {
    expect(isTechnicalMetric("mains.frequency")).toBe(true);
    expect(isTechnicalMetric("jetson.soc_temperature")).toBe(true);
    expect(isTechnicalMetric("air.temperature")).toBe(false);
    expect(isTechnicalMetric("tank.ec")).toBe(false);
  });
});

describe("isUnreadEc", () => {
  it("hanya bacaan ≤ 0 yang dianggap belum terbaca", () => {
    expect(isUnreadEc(num(0))).toBe(true);
    expect(isUnreadEc(num(0.4))).toBe(false);
    expect(isUnreadEc(null)).toBe(false);
    expect(isUnreadEc({ value: null, textValue: null })).toBe(false);
  });
});
