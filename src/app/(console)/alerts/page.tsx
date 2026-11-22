"use client";

import { BellOff } from "lucide-react";
import { useState } from "react";
import { AlertItem } from "@/components/alerts/alert-item";
import { PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/api/client";
import type { AlertFilters } from "@/lib/api/endpoints";
import { useAlerts, useOverview } from "@/lib/api/queries";
import type { AlertSeverity } from "@/lib/api/types";

type AckFilter = "open" | "acked" | "all";
/** ATTENTION = darurat + perlu perhatian (bawaan). Info rutin (mis. patroli selesai) dipisah supaya tidak menumpuk. */
type SevFilter = AlertSeverity | "ALL" | "ATTENTION";

export default function AlertsPage() {
  const [ack, setAck] = useState<AckFilter>("open");
  const [sev, setSev] = useState<SevFilter>("ATTENTION");
  const [page, setPage] = useState(0);
  const base = { acknowledged: ack === "all" ? undefined : ack === "acked", page, size: 20 };
  const single: AlertSeverity | undefined = sev === "ALL" || sev === "ATTENTION" ? undefined : sev;
  // Backend hanya menyaring satu tingkat: "Penting" = dua permintaan (darurat + perlu perhatian) yang digabung.
  const filtersA: AlertFilters = { ...base, severity: sev === "ATTENTION" ? "CRITICAL" : single };
  const filtersB: AlertFilters = { ...base, severity: sev === "ATTENTION" ? "WARNING" : single };
  const qa = useAlerts(filtersA);
  const qb = useAlerts(filtersB); // bukan "Penting": kunci sama dengan qa, tidak ada permintaan tambahan
  const merged = sev === "ATTENTION";
  const q = merged ? { ...qa, isPending: qa.isPending || qb.isPending, error: qa.error ?? qb.error, isFetching: qa.isFetching || qb.isFetching, refetch: () => (qa.refetch(), qb.refetch()) } : qa;
  // Darurat di atas, lalu perlu perhatian.
  const content = merged ? [...(qa.data?.content ?? []), ...(qb.data?.content ?? [])]  : (qa.data?.content ?? []);
  const totalPages = merged ? Math.max(qa.data?.totalPages ?? 0, qb.data?.totalPages ?? 0) : (qa.data?.totalPages ?? 0);
  const totalElements = merged ? (qa.data?.totalElements ?? 0) + (qb.data?.totalElements ?? 0) : (qa.data?.totalElements ?? 0);
  const counts = useOverview((o) => o.alerts).data;
  const info = counts ? Math.max(0, counts.unacknowledged - counts.critical - counts.warning) : 0;

  return (
    <>
      <PageHeader
        title="Peringatan"
        subtitle={counts ? `${counts.critical} darurat · ${counts.warning} perlu perhatian${info > 0 ? ` · ${info} info rutin` : ""}` : undefined}
      />
      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <Segmented<AckFilter>
            label="Status penanganan"
            className="flex-wrap"
            value={ack}
            onChange={(v) => (setAck(v), setPage(0))}
            options={[
              { value: "open", label: "Belum ditangani" },
              { value: "acked", label: "Sudah ditangani" },
              { value: "all", label: "Semua" },
            ]}
          />
          <Segmented<SevFilter>
            label="Tingkat"
            className="flex-wrap"
            value={sev}
            onChange={(v) => (setSev(v), setPage(0))}
            options={[
              { value: "ATTENTION", label: "Penting" },
              { value: "CRITICAL", label: "Darurat" },
              { value: "WARNING", label: "Perlu perhatian" },
              { value: "INFO", label: "Info rutin" },
              { value: "ALL", label: "Semua tingkat" },
            ]}
          />
        </div>
        {q.isPending ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-inner" />
            ))}
          </div>
        ) : q.error ? (
          <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />
        ) : !content.length ? (
          <EmptyState
            icon={<BellOff aria-hidden className="size-5" strokeWidth={2} />}
            title={sev === "ATTENTION" ? "Tidak ada peringatan penting" : "Tidak ada peringatan"}
            hint={sev === "ATTENTION" ? "Semua aman. Catatan rutin ada di pilihan \"Info rutin\"." : "Semua aman untuk pilihan ini."}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="grid gap-2 lg:grid-cols-2">
              {content.map((a) => (
                <AlertItem key={a.id} alert={a} />
              ))}
            </div>
            <Pagination page={qa.data?.page ?? 0} totalPages={totalPages} totalElements={totalElements} onChange={setPage} busy={q.isFetching} />
          </div>
        )}
      </Card>
    </>
  );
}
