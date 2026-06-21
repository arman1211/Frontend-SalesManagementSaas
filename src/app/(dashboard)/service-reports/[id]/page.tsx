"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import {
  CustomerSelect,
  EntitySelect,
} from "@/components/forms/entity-customer-select";
import {
  DocumentDetailShell,
  MetaGrid,
} from "@/components/documents/document-detail-shell";
import { PdfActions } from "@/components/documents/pdf-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToastMutation } from "@/hooks/use-app-query";
import { pdfApi } from "@/lib/api/pdf";
import { serviceReportsApi } from "@/lib/api/operations";
import { formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function ServiceReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [editOpen, setEditOpen] = useState(false);

  const { data: report, isLoading } = useQuery({
    queryKey: queryKeys.serviceReports.detail(id),
    queryFn: () => serviceReportsApi.get(id),
  });

  const completeMutation = useToastMutation({
    mutationFn: () => serviceReportsApi.complete(id),
    successMessage: "Service report marked complete.",
    invalidateKeys: [queryKeys.serviceReports.detail(id), queryKeys.serviceReports.all],
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!report) return null;

  const isDraft = report.status === "draft";

  return (
    <>
      <DocumentDetailShell
        backHref={APP_ROUTES.serviceReports}
        backLabel="Service Reports"
        title={`Service Report ${report.reference_number}`}
        subtitle={`${report.customer_name} · ${formatDate(report.report_date)}`}
        status={report.status}
        actions={
          <>
            <PdfActions
              pdfPath={pdfApi.serviceReport(id)}
              filename={`Service-Report-${report.reference_number}.pdf`}
            />
            {isDraft ? (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                Edit draft
              </Button>
            ) : null}
            {isDraft ? (
              <Button size="sm" onClick={() => completeMutation.mutate()} isLoading={completeMutation.isPending}>
                Mark complete
              </Button>
            ) : null}
          </>
        }
      >
        <MetaGrid
          items={[
            { label: "Customer", value: <Link href={`${APP_ROUTES.customers}/${report.customer}`} className="text-indigo-600 hover:underline">{report.customer_name}</Link> },
            { label: "Entity", value: report.entity_name ?? "—" },
            { label: "LPO", value: report.customer_lpo || "—" },
            { label: "DRN", value: report.drn || "—" },
            { label: "Site", value: report.site_location || "—" },
            { label: "Technician", value: report.technician_name || "—" },
            { label: "Job status", value: report.job_status?.replace(/_/g, " ") ?? "—" },
            { label: "Completion", value: formatDate(report.completion_date) },
          ]}
        />

        {report.equipment_details ? (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Equipment</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{report.equipment_details}</p>
          </section>
        ) : null}

        {report.work_description ? (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Work performed</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{report.work_description}</p>
          </section>
        ) : null}

        {report.recommendations ? (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Recommendations</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{report.recommendations}</p>
          </section>
        ) : null}
      </DocumentDetailShell>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit service report" size="xl">
        <ServiceReportEditForm report={report} onSuccess={() => setEditOpen(false)} />
      </Modal>
    </>
  );
}

function ServiceReportEditForm({
  report,
  onSuccess,
}: {
  report: Awaited<ReturnType<typeof serviceReportsApi.get>>;
  onSuccess?: () => void;
}) {
  const [entity, setEntity] = useState(report.entity ?? "");
  const [customer, setCustomer] = useState(report.customer);
  const [date, setDate] = useState(toInputDate(report.report_date));
  const [lpo, setLpo] = useState(report.customer_lpo ?? "");
  const [drn, setDrn] = useState(report.drn ?? "");
  const [site, setSite] = useState(report.site_location ?? "");
  const [technician, setTechnician] = useState(report.technician_name ?? "");
  const [equipment, setEquipment] = useState(report.equipment_details ?? "");
  const [work, setWork] = useState(report.work_description ?? "");
  const [recommendations, setRecommendations] = useState(report.recommendations ?? "");

  const mutation = useToastMutation({
    mutationFn: () =>
      serviceReportsApi.update(report.id, {
        entity,
        customer,
        report_date: date,
        customer_lpo: lpo,
        drn,
        site_location: site,
        technician_name: technician,
        equipment_details: equipment,
        work_description: work,
        recommendations,
      }),
    successMessage: "Service report updated.",
    invalidateKeys: [queryKeys.serviceReports.detail(report.id), queryKeys.serviceReports.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <EntitySelect value={entity} onChange={setEntity} />
        <CustomerSelect value={customer} onChange={setCustomer} />
        <div className="space-y-2">
          <Label>Report date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Technician</Label>
          <Input value={technician} onChange={(e) => setTechnician(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>LPO</Label>
          <Input value={lpo} onChange={(e) => setLpo(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>DRN</Label>
          <Input value={drn} onChange={(e) => setDrn(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Site location</Label>
          <Input value={site} onChange={(e) => setSite(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Equipment details</Label>
          <Textarea value={equipment} onChange={(e) => setEquipment(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Work description</Label>
          <Textarea value={work} onChange={(e) => setWork(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Recommendations</Label>
          <Textarea value={recommendations} onChange={(e) => setRecommendations(e.target.value)} />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>Save changes</Button>
      </div>
    </form>
  );
}
