"use client";

import { Check, Hourglass } from "lucide-react";
import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TechInfo } from "@/components/ui/tech-info";
import { useIrrigationMode, useSetIrrigationMode } from "@/lib/api/queries";
import type { IrrigationModeValue } from "@/lib/api/endpoints";
import { useCanWrite } from "@/lib/auth/use-session";
import { cn } from "@/lib/cn";
import { aiNotReadyReasons, modeErrorMessage, modeLabel } from "@/lib/irrigation-mode";
import { formatDateTime } from "@/lib/format";

/* "Lama siram": Saya atur (jam & lama dari jadwal) atau Dihitung AI (jam tetap dari jadwal, AI menentukan lama; lama yang
 * diisi petani menjadi cadangan). Operator mengubah; Pemantau hanya melihat. Bila backend belum punya rutenya (404 atau
 * galat apa pun), kartu tidak tampil sama sekali. */

const DESCRIPTION: Record<IrrigationModeValue, string> = {
  MANUAL: "Pompa menyala pada jam dan selama waktu yang Anda isi di jadwal.",
  AI: "Jam siram tetap sesuai jadwal. AI yang menentukan berapa lama. Kalau AI tidak bisa menjawab, dipakai lama yang Anda isi.",
};

function Option({
  value,
  selected,
  disabled,
  onPick,
  note,
}: {
  value: IrrigationModeValue;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
  note?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && !selected && onPick()}
      className={cn(
        "flex min-h-24 flex-1 flex-col items-start gap-1 rounded-control p-4 text-left ring-1 transition",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        selected ? "bg-active text-active-fg ring-active" : "bg-card-2 text-ink ring-line",
        disabled && !selected ? "cursor-not-allowed opacity-70" : !selected && "hover:bg-sunken",
      )}
    >
      <span className="flex w-full items-center justify-between gap-2 text-base font-semibold">
        {modeLabel[value]}
        {selected && <Check aria-hidden className="size-5" strokeWidth={2.5} />}
      </span>
      <span className={cn("text-sm", selected ? "opacity-90" : "text-ink-2")}>{DESCRIPTION[value]}</span>
      {note && <span className={cn("mt-1 text-sm font-medium", selected ? "opacity-90" : "text-warn-ink")}>{note}</span>}
    </button>
  );
}

export function IrrigationModeCard() {
  const canWrite = useCanWrite();
  const q = useIrrigationMode();
  const set = useSetIrrigationMode();
  const [target, setTarget] = useState<IrrigationModeValue | null>(null);

  // Menunggu atau backend lama (404/galat): diam saja, perilaku lama tetap jalan.
  if (!q.data) return null;
  const m = q.data;
  const current: IrrigationModeValue = m.mode === "AI" ? "AI" : "MANUAL";
  const reasons = aiNotReadyReasons(m.aiNotReadyCodes);
  const aiBlocked = !m.aiReady;
  const aiNote = aiBlocked ? (reasons.length ? reasons.join(". ") : "AI belum siap dipakai sekarang") : undefined;

  function close() {
    setTarget(null);
    set.reset();
  }

  return (
    <Card>
      <CardHeader title="Lama siram" icon={Hourglass} />
      <p className="mb-3 text-sm text-ink-2">Jam siram selalu sesuai jadwal di bawah. Pilih siapa yang menentukan berapa lama pompa menyala.</p>
      <div role="radiogroup" aria-label="Pilihan lama siram" className="flex flex-col gap-2 sm:flex-row">
        <Option value="MANUAL" selected={current === "MANUAL"} disabled={!canWrite} onPick={() => setTarget("MANUAL")} />
        <Option value="AI" selected={current === "AI"} disabled={!canWrite || aiBlocked} onPick={() => setTarget("AI")} note={aiNote} />
      </div>
      {current === "AI" && aiBlocked && (
        <p className="mt-3 rounded-inner bg-warn-soft px-3.5 py-2.5 text-sm text-warn-ink">AI belum bisa dipakai sekarang, jadi siram memakai lama yang Anda isi.</p>
      )}
      {current === "AI" && !aiBlocked && <p className="mt-3 text-sm text-ink-2">Pupuk selalu ikut siram. Kalau hari ini tidak disiram, pupuk ikut ditunda.</p>}
      {!canWrite && <p className="mt-3 text-sm text-muted">Hanya Operator yang bisa mengubah pilihan ini.</p>}
      {(m.updatedBy || m.updatedAt || m.aiNotReadyCodes.length > 0) && (
        <TechInfo className="mt-3 px-3 py-1.5 text-xs">
          <p className="mt-1.5 font-mono break-words text-ink-2">
            <span className="block">
              mode: {m.mode} · aiReady: {String(m.aiReady)}
            </span>
            {m.aiNotReadyCodes.length > 0 && <span className="block">aiNotReadyCodes: {m.aiNotReadyCodes.join(", ")}</span>}
            {m.updatedBy && <span className="block">updatedBy: {m.updatedBy}</span>}
            {m.updatedAt && <span className="block">updatedAt: {formatDateTime(m.updatedAt)}</span>}
          </p>
        </TechInfo>
      )}
      <ConfirmDialog
        open={target !== null}
        onClose={close}
        onConfirm={() => target && set.mutate(target, { onSuccess: close })}
        pending={set.isPending}
        error={set.error ? modeErrorMessage(set.error, m.aiNotReadyCodes) : null}
        title={target === "AI" ? "Pakai Dihitung AI?" : "Pakai Saya atur?"}
        confirmLabel={target === "AI" ? "Ya, pakai Dihitung AI" : "Ya, pakai Saya atur"}
      >
        {target === "AI" ? (
          <>
            Jam siram tetap sesuai jadwal. AI yang menentukan berapa lama pompa menyala. Lama yang Anda isi di jadwal hanya dipakai bila AI tidak bisa menjawab. Kalau AI menilai hari ini tidak perlu
            siram, siram dilewati dan pupuk ikut ditunda.
          </>
        ) : (
          <>Pompa siram menyala pada jam dan selama waktu yang Anda isi di jadwal. AI tidak lagi menentukan lama siram.</>
        )}
      </ConfirmDialog>
    </Card>
  );
}
