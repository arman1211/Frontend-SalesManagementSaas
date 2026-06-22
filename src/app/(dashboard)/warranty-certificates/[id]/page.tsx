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
  WarrantyItemsEditor,
  buildWarrantyItemsPayload,
} from "@/components/forms/warranty-items-editor";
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
import { warrantyCertificatesApi } from "@/lib/api/operations";
import { formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import type { WarrantyItemInput } from "@/types/api";

export default function WarrantyCertificateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [editOpen, setEditOpen] = useState(false);

  const { data: certificate, isLoading } = useQuery({
    queryKey: queryKeys.warrantyCertificates.detail(id),
    queryFn: () => warrantyCertificatesApi.get(id),
  });

  const issueMutation = useToastMutation({
    mutationFn: () => warrantyCertificatesApi.issue(id),
    successMessage: "Warranty certificate issued.",
    invalidateKeys: [queryKeys.warrantyCertificates.detail(id), queryKeys.warrantyCertificates.all],
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!certificate) return null;

  const isDraft = certificate.status === "draft";

  return (
    <>
      <DocumentDetailShell
        backHref={APP_ROUTES.warrantyCertificates}
        backLabel="Warranty Certificates"
        title={`Warranty Certificate ${certificate.reference_number}`}
        subtitle={`${certificate.customer_name} · ${formatDate(certificate.certificate_date)}`}
        status={certificate.status}
        actions={
          <>
            <PdfActions
              pdfPath={pdfApi.warrantyCertificate(id)}
              filename={`Warranty-Certificate-${certificate.reference_number}.pdf`}
            />
            {isDraft ? (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                Edit draft
              </Button>
            ) : null}
            {isDraft ? (
              <Button
                size="sm"
                onClick={() => issueMutation.mutate()}
                isLoading={issueMutation.isPending}
              >
                Issue certificate
              </Button>
            ) : null}
          </>
        }
      >
        <MetaGrid
          items={[
            {
              label: "Customer",
              value: (
                <Link
                  href={`${APP_ROUTES.customers}/${certificate.customer}`}
                  className="text-indigo-600 hover:underline"
                >
                  {certificate.customer_name}
                </Link>
              ),
            },
            { label: "Entity", value: certificate.entity_name ?? "—" },
            { label: "Project", value: certificate.project_name || "—" },
            { label: "Attention", value: certificate.attention_person || "—" },
            { label: "Finishing date", value: formatDate(certificate.finishing_date) },
            { label: "Warranty until", value: formatDate(certificate.warranty_end_date) },
            { label: "Warranty period", value: `${certificate.warranty_months ?? 6} months` },
            { label: "LPO", value: certificate.customer_lpo || "—" },
            { label: "Reference", value: certificate.service_report_reference || "—" },
          ]}
        />

        {certificate.items && certificate.items.length > 0 ? (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Products / equipment covered</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-2 py-2">#</th>
                    <th className="px-2 py-2">Product</th>
                    <th className="px-2 py-2">Specification</th>
                    <th className="px-2 py-2">ID / ref.</th>
                    <th className="px-2 py-2">Location / site</th>
                  </tr>
                </thead>
                <tbody>
                  {certificate.items.map((item) => (
                    <tr key={item.serial_number} className="border-b border-slate-100">
                      <td className="px-2 py-2 text-slate-600">{item.serial_number}</td>
                      <td className="px-2 py-2 font-medium text-slate-900">{item.product_name}</td>
                      <td className="px-2 py-2 text-slate-700">{item.specification || "—"}</td>
                      <td className="px-2 py-2 text-slate-700">{item.identifier || "—"}</td>
                      <td className="px-2 py-2 text-slate-700">{item.location_display || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {certificate.work_title || certificate.work_description ? (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Work covered</h3>
            {certificate.work_title ? (
              <p className="mt-2 text-sm font-medium text-slate-900">{certificate.work_title}</p>
            ) : null}
            {certificate.work_description ? (
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                {certificate.work_description}
              </p>
            ) : null}
          </section>
        ) : null}

        {certificate.warranty_statement ? (
          <section className="rounded-xl border border-blue-100 bg-blue-50/50 p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Warranty guarantee</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {certificate.warranty_statement}
            </p>
          </section>
        ) : null}

        {certificate.signatory_name ? (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">Authorised signatory</h3>
            <p className="mt-2 text-sm text-slate-700">{certificate.signatory_name}</p>
            {certificate.signatory_phone ? (
              <p className="text-sm text-slate-600">{certificate.signatory_phone}</p>
            ) : null}
            {certificate.signatory_email ? (
              <p className="text-sm text-slate-600">{certificate.signatory_email}</p>
            ) : null}
          </section>
        ) : null}
      </DocumentDetailShell>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit warranty certificate" size="xl">
        <WarrantyCertificateEditForm certificate={certificate} onSuccess={() => setEditOpen(false)} />
      </Modal>
    </>
  );
}

function WarrantyCertificateEditForm({
  certificate,
  onSuccess,
}: {
  certificate: Awaited<ReturnType<typeof warrantyCertificatesApi.get>>;
  onSuccess?: () => void;
}) {
  const [entity, setEntity] = useState(certificate.entity ?? "");
  const [customer, setCustomer] = useState(certificate.customer);
  const [date, setDate] = useState(toInputDate(certificate.certificate_date));
  const [projectName, setProjectName] = useState(certificate.project_name ?? "");
  const [attention, setAttention] = useState(certificate.attention_person ?? "");
  const [finishingDate, setFinishingDate] = useState(
    certificate.finishing_date ? toInputDate(certificate.finishing_date) : "",
  );
  const [lpo, setLpo] = useState(certificate.customer_lpo ?? "");
  const [pecRef, setPecRef] = useState(certificate.service_report_reference ?? "");
  const [workTitle, setWorkTitle] = useState(certificate.work_title ?? "");
  const [workDescription, setWorkDescription] = useState(certificate.work_description ?? "");
  const [warrantyMonths, setWarrantyMonths] = useState(
    String(certificate.warranty_months ?? 6),
  );
  const [warrantyStatement, setWarrantyStatement] = useState(
    certificate.warranty_statement ?? "",
  );
  const [signatoryName, setSignatoryName] = useState(certificate.signatory_name ?? "");
  const [signatoryPhone, setSignatoryPhone] = useState(certificate.signatory_phone ?? "");
  const [signatoryEmail, setSignatoryEmail] = useState(certificate.signatory_email ?? "");
  const [items, setItems] = useState<WarrantyItemInput[]>(
    (certificate.items ?? []).length > 0
      ? (certificate.items ?? []).map((item) => ({
          product_name: item.product_name,
          specification: item.specification ?? "",
          identifier: item.identifier ?? "",
          location: item.location ?? "",
          site_reference: item.site_reference ?? "",
        }))
      : [{ product_name: "", specification: "", identifier: "", location: "", site_reference: "" }],
  );

  const mutation = useToastMutation({
    mutationFn: () =>
      warrantyCertificatesApi.update(certificate.id, {
        entity,
        customer,
        certificate_date: date,
        project_name: projectName,
        attention_person: attention,
        finishing_date: finishingDate || undefined,
        customer_lpo: lpo,
        service_report_reference: pecRef,
        work_title: workTitle,
        work_description: workDescription,
        warranty_months: Number(warrantyMonths),
        warranty_statement: warrantyStatement,
        signatory_name: signatoryName,
        signatory_phone: signatoryPhone,
        signatory_email: signatoryEmail,
        items: buildWarrantyItemsPayload(items),
      }),
    successMessage: "Warranty certificate updated.",
    invalidateKeys: [
      queryKeys.warrantyCertificates.detail(certificate.id),
      queryKeys.warrantyCertificates.all,
    ],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <EntitySelect value={entity} onChange={setEntity} />
        <CustomerSelect value={customer} onChange={setCustomer} />
        <div className="space-y-2">
          <Label>Certificate date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Warranty period (months)</Label>
          <Input
            type="number"
            min={1}
            value={warrantyMonths}
            onChange={(e) => setWarrantyMonths(e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Project name</Label>
          <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Attention</Label>
          <Input value={attention} onChange={(e) => setAttention(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Customer LPO</Label>
          <Input value={lpo} onChange={(e) => setLpo(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Finishing date</Label>
          <Input
            type="date"
            value={finishingDate}
            onChange={(e) => setFinishingDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Service report / reference</Label>
          <Input value={pecRef} onChange={(e) => setPecRef(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Work title</Label>
          <Input value={workTitle} onChange={(e) => setWorkTitle(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Work description</Label>
          <Textarea value={workDescription} onChange={(e) => setWorkDescription(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Warranty statement</Label>
          <Textarea
            value={warrantyStatement}
            onChange={(e) => setWarrantyStatement(e.target.value)}
            placeholder="Leave blank to auto-generate on issue"
          />
        </div>
        <div className="space-y-2">
          <Label>Signatory name</Label>
          <Input value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Signatory phone</Label>
          <Input value={signatoryPhone} onChange={(e) => setSignatoryPhone(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Signatory email</Label>
          <Input
            type="email"
            value={signatoryEmail}
            onChange={(e) => setSignatoryEmail(e.target.value)}
          />
        </div>
      </div>

      <WarrantyItemsEditor items={items} onChange={setItems} />

      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
