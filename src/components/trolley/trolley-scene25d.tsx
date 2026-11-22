"use client";

import { trolleyLayout } from "@/config/dashboard-layout";
import { cn } from "@/lib/cn";
import { RAIL_LENGTH_M, stationX } from "./trolley-model";

/* Rel dan kereta kamera dalam gambar 2.5D (isometrik) berupa SVG: ringan di ponsel (tanpa WebGL, tanpa pustaka 3D)
 * dan tetap terbaca di tema terang maupun gelap karena warnanya dari token tema. Skema, bukan model tepat:
 * rel 6 m di atas dua bedeng (barat dan timur), stasiun bernomor di atas rel, kereta bergeser sepanjang rel.
 * Satuan meter; x = selatan (HOME) → utara (END), y = atas, z = timur (menghadap penonton).
 * Ukuran huruf dan nomor sengaja besar: gambar ini diperkecil ±0,5× di ponsel. Nomor stasiun selang-seling
 * (atas/bawah) supaya area ketuk tiap nomor tidak berhimpitan dengan tetangganya. */

export type TrolleySceneProps = {
  /** Posisi kereta yang digambar (m sepanjang rel); null = belum diketahui (kereta tidak digambar). */
  x: number | null;
  /** Kamera menghadap barat; null = belum dilaporkan (digambar ke timur, posisi aman). */
  panWest: boolean | null;
  moving: boolean;
  /** Patroli berjalan: lampu REC di kotak kamera menyala. */
  patrol: boolean;
  fault: boolean;
  selected: number | null;
  /** Tanpa ini stasiun hanya gambar (Pemantau tidak boleh memindahkan kereta). */
  onSelect?: (station: number) => void;
  reduceMotion: boolean;
  className?: string;
};

// Proyeksi: satuan gambar per meter. Sumbu x naik ke kanan, z turun ke kanan (menghadap penonton), y naik.
const S = 100;
const AX = [0.9, -0.4] as const;
const AZ = [0.5, 0.42] as const;
const RAIL_Y = 1.15;
const BED_Z = 0.78;
const BED_HALF = 0.27;
const BED_H = 0.2;
const FLOOR_Z = 1.1;
const CHIP_R = 26;
const CHIP_LOW = 52; // jarak nomor "bawah" di atas rel
const CHIP_HIGH = 118; // nomor "atas"

type Pt = readonly [number, number];
const P = (x: number, y: number, z: number): Pt => [S * (x * AX[0] + z * AZ[0]), S * (x * AX[1] + z * AZ[1] - y)];
const pts = (list: Pt[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
const chipOffset = (n: number) => (n % 2 === 1 ? CHIP_LOW : CHIP_HIGH);

// Kotak pandang dari titik-titik yang benar-benar digambar (+ ruang tepi).
const extent: Pt[] = [
  P(-0.3, 0, FLOOR_Z),
  P(-0.3, 0, -FLOOR_Z),
  P(RAIL_LENGTH_M + 0.3, 0, FLOOR_Z),
  P(RAIL_LENGTH_M + 0.3, 0, -FLOOR_Z),
  [P(stationX(trolleyLayout.stationCount), RAIL_Y, 0)[0] + CHIP_R, P(stationX(trolleyLayout.stationCount), RAIL_Y, 0)[1] - CHIP_HIGH - CHIP_R],
  [P(RAIL_LENGTH_M, RAIL_Y, 0)[0] + 150, P(RAIL_LENGTH_M, RAIL_Y, 0)[1] + 10],
  [P(-0.3, 0, 0)[0] - 64, P(-0.3, 0, FLOOR_Z)[1]],
];
const MIN_X = Math.min(...extent.map((c) => c[0])) - 10;
const MAX_X = Math.max(...extent.map((c) => c[0])) + 10;
const MIN_Y = Math.min(...extent.map((c) => c[1])) - 10;
const MAX_Y = Math.max(...extent.map((c) => c[1])) + 26;
const VIEW = `${MIN_X.toFixed(0)} ${MIN_Y.toFixed(0)} ${(MAX_X - MIN_X).toFixed(0)} ${(MAX_Y - MIN_Y).toFixed(0)}`;

/** Satu bedeng memanjang (kotak) dengan tanaman kecil di atasnya. */
function Bed({ z, label }: { z: number; label: string }) {
  const x0 = 0.25;
  const x1 = RAIL_LENGTH_M - 0.25;
  const z0 = z - BED_HALF;
  const z1 = z + BED_HALF;
  const top = [P(x0, BED_H, z0), P(x1, BED_H, z0), P(x1, BED_H, z1), P(x0, BED_H, z1)];
  const front = [P(x0, 0, z1), P(x1, 0, z1), P(x1, BED_H, z1), P(x0, BED_H, z1)];
  const end = [P(x0, 0, z0), P(x0, 0, z1), P(x0, BED_H, z1), P(x0, BED_H, z0)];
  const plants = Array.from({ length: 10 }, (_, i) => x0 + 0.35 + i * 0.55);
  const [lx, ly] = P(x1 + 0.5, BED_H, z);
  return (
    <g>
      <polygon points={pts(end)} className="fill-accent/25 stroke-line" strokeWidth={1.5} />
      <polygon points={pts(front)} className="fill-accent/35 stroke-line" strokeWidth={1.5} />
      <polygon points={pts(top)} className="fill-card-2 stroke-line" strokeWidth={1.5} />
      {plants.map((x) => {
        const [cx, cy] = P(x, BED_H, z);
        return (
          <g key={x}>
            <ellipse cx={cx} cy={cy - 11} rx={14} ry={14} className="fill-accent/60" />
            <ellipse cx={cx - 6} cy={cy - 16} rx={8} ry={9} className="fill-accent/80" />
          </g>
        );
      })}
      <text x={lx} y={ly + 8} className="fill-muted text-[22px] font-semibold" textAnchor="start">
        {label}
      </text>
    </g>
  );
}

function Station({ n, selected, onSelect }: { n: number; selected: boolean; onSelect?: (n: number) => void }) {
  const [rx, ry] = P(stationX(n), RAIL_Y, 0);
  const cy = ry - chipOffset(n);
  const body = (
    <>
      <line x1={rx} y1={ry - 4} x2={rx} y2={cy + CHIP_R} className="stroke-accent/45" strokeWidth={2.5} />
      <circle cx={rx} cy={ry} r={5} className="fill-accent" />
      <circle cx={rx} cy={cy} r={CHIP_R} className={cn("transition", selected ? "fill-accent stroke-accent" : "fill-card stroke-accent")} strokeWidth={3.5} />
      <text x={rx} y={cy + 8} textAnchor="middle" className={cn("text-[24px] font-bold select-none", selected ? "fill-accent-fg" : "fill-accent-ink")}>
        {n}
      </text>
    </>
  );
  if (!onSelect) return <g>{body}</g>;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Stasiun ${n}`}
      aria-pressed={selected}
      onClick={() => onSelect(n)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(n);
        }
      }}
      className="cursor-pointer outline-none focus-visible:[&>circle:nth-of-type(2)]:stroke-ink focus-visible:[&>circle:nth-of-type(2)]:stroke-[6]"
    >
      {body}
      {/* Area ketuk lebih besar dari lingkarannya. */}
      <circle cx={rx} cy={cy} r={CHIP_R + 12} fill="transparent" />
    </g>
  );
}

function Trolley({ x, west, patrol, fault, moving, reduceMotion }: { x: number; west: boolean; patrol: boolean; fault: boolean; moving: boolean; reduceMotion: boolean }) {
  const [tx, ty] = P(x, RAIL_Y, 0);
  // Arah kamera: timur = menghadap penonton (turun ke kanan), barat = menjauh (naik ke kiri).
  const sign = west ? -1 : 1;
  const len = Math.hypot(AZ[0], AZ[1]);
  const dx = (AZ[0] / len) * sign;
  const dy = (AZ[1] / len) * sign;
  const cone = pts([[0, 26], [dx * 84 - dy * 28, 26 + dy * 84 + dx * 28], [dx * 84 + dy * 28, 26 + dy * 84 - dx * 28]]);
  return (
    <g
      data-testid="trolley"
      data-pan={west ? "barat" : "timur"}
      aria-hidden
      style={{ transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`, transition: reduceMotion ? "none" : "transform 1s linear" }}
    >
      <polygon points={cone} className="fill-info/25" />
      {/* Roda di rel, badan kereta, lalu kotak kamera menggantung di bawahnya. */}
      <circle cx={-24} cy={-3} r={7} className="fill-ink-2" />
      <circle cx={24} cy={-3} r={7} className="fill-ink-2" />
      <rect x={-36} y={-26} width={72} height={26} rx={8} className={cn("fill-card stroke-ink-2", fault && "stroke-danger")} strokeWidth={fault ? 5 : 3} />
      <rect x={-22} y={8} width={44} height={32} rx={8} className="fill-info stroke-ink-2" strokeWidth={2.5} />
      <circle cx={dx * 11} cy={25 + dy * 8} r={8} className="fill-card" />
      {patrol && <circle data-testid="rec" cx={26} cy={-40} r={9} className={cn("fill-danger", !reduceMotion && "animate-pulse")} />}
      {moving && <circle cx={0} cy={-44} r={6} className={cn("fill-accent", !reduceMotion && "animate-pulse")} />}
    </g>
  );
}

/** Gambar rel + kereta kamera 2.5D; ketuk nomor stasiun untuk memilihnya (bila `onSelect` ada). */
export function TrolleyScene25d({ x, panWest, moving, patrol, fault, selected, onSelect, reduceMotion, className }: TrolleySceneProps) {
  const [ax, ay] = P(-0.3, 0, 0);
  const stations = Array.from({ length: trolleyLayout.stationCount }, (_, i) => i + 1);
  const railA = P(0, RAIL_Y, 0);
  const railB = P(RAIL_LENGTH_M, RAIL_Y, 0);
  return (
    <svg viewBox={VIEW} role="group" aria-label="Gambar rel kereta kamera dilihat dari atas-samping" className={cn("block h-auto w-full", className)}>
      <polygon points={pts([P(-0.3, 0, -FLOOR_Z), P(RAIL_LENGTH_M + 0.3, 0, -FLOOR_Z), P(RAIL_LENGTH_M + 0.3, 0, FLOOR_Z), P(-0.3, 0, FLOOR_Z)])} className="fill-card stroke-line" strokeWidth={2} />
      <Bed z={-BED_Z} label="Barat" />
      {/* Tiang penyangga dan rel (V-slot) di atas, di tengah antara dua bedeng. */}
      {[0, RAIL_LENGTH_M / 2, RAIL_LENGTH_M].map((px) => {
        const [bx0, by0] = P(px, 0, 0);
        const [tx, ty] = P(px, RAIL_Y, 0);
        return <line key={px} x1={bx0} y1={by0} x2={tx} y2={ty} className="stroke-line" strokeWidth={7} strokeLinecap="round" />;
      })}
      <line x1={railA[0]} y1={railA[1]} x2={railB[0]} y2={railB[1]} className="stroke-ink-2" strokeWidth={8} strokeLinecap="round" />
      <Bed z={BED_Z} label="Timur" />
      {stations.map((n) => (
        <Station key={n} n={n} selected={selected === n} onSelect={onSelect} />
      ))}
      <text x={ax - 8} y={ay + 30} textAnchor="end" className="fill-ink-2 text-[22px] font-bold">
        Awal
      </text>
      <text x={railB[0] + 18} y={railB[1] - 6} textAnchor="start" className="fill-ink-2 text-[22px] font-bold">
        Utara
      </text>
      {x != null && <Trolley x={x} west={panWest === true} patrol={patrol} fault={fault} moving={moving} reduceMotion={reduceMotion} />}
      <desc>Skema rel 6 meter dengan 10 stasiun di antara dua bedeng.</desc>
    </svg>
  );
}
