"use client";

import { IrrigationModeCard } from "@/components/actuators/irrigation-mode-card";
import { AiRelevantStatus } from "@/components/ai/ai-service-cards";
import { IrrigationRunsCard } from "@/components/actuators/irrigation-runs";
import { IrrigationScheduleCard } from "@/components/actuators/irrigation-schedule";
import { FertilizationCard } from "@/components/fertilization/fertilization-card";
import { FertilizationRunsCard } from "@/components/fertilization/fertilization-runs";
import { PageHeader } from "@/components/shell/page-header";

/** Jadwal siram harian + pupuk terjadwal (dituang sebelum jam siram pertama pada hari pupuk).
 *  Jam siram selalu dari jadwal; kartu "Lama siram" menentukan siapa yang menetapkan lamanya (petani atau AI).
 *  Semua peran bisa membuka; hanya operator yang bisa mengubah. */
export default function IrrigationPage() {
  return (
    <>
      <PageHeader title="Siram & pupuk" subtitle="Siram menyala setiap hari pada jam yang Anda isi. Pada hari pupuk, pupuk dituang dulu." />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {/* Status AI penuh hanya bila AI memang dipakai (lama siram = Dihitung AI, atau takaran pupuk = Dihitung AI);
            bila tidak, cukup baris ringkas saat AI bermasalah (jadwal pupuk tetap disimpan di layanan AI). */}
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
