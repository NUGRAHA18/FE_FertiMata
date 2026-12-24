"use client";

import { IrrigationModeCard } from "@/components/actuators/irrigation-mode-card";
import { AiRelevantStatus } from "@/components/ai/ai-service-cards";
import { IrrigationRunsCard } from "@/components/actuators/irrigation-runs";
import { IrrigationScheduleCard } from "@/components/actuators/irrigation-schedule";
import { FertilizationCard } from "@/components/fertilization/fertilization-card";
import { FertilizationRunsCard } from "@/components/fertilization/fertilization-runs";
import { PageHeader } from "@/components/shell/page-header";

/** Jadwal siram harian + pupuk terjadwal. Jam selalu dari jadwal; "Lama siram" ditentukan petani atau AI.
 * Semua peran boleh melihat, hanya operator yang mengubah. */
export default function IrrigationPage() {
  return (
    <>
      <PageHeader title="Siram & pupuk" subtitle="Siram menyala setiap hari pada jam yang Anda isi. Pada hari pupuk, pupuk dituang dulu." />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {/* Status lengkap hanya bila AI dipakai; selain itu cukup baris ringkas saat AI bermasalah. */}
        <AiRelevantStatus />
        <IrrigationModeCard />
        <IrrigationScheduleCard />
        <FertilizationCard />
        <IrrigationRunsCard />
        <FertilizationRunsCard />
      </div>
    </>
  );
}
