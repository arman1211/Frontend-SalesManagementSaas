"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus } from "lucide-react";

import {
  CustomerSelect,
  EntitySelect,
} from "@/components/forms/entity-customer-select";
import {
  WarrantyItemsEditor,
  buildWarrantyItemsPayload,
} from "@/components/forms/warranty-items-editor";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  SearchBar,
} from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { serviceReportsApi, warrantyCertificatesApi } from "@/lib/api/operations";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import type { WarrantyItemInput } from "@/types/api";

export default function WarrantyCertificatesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.warrantyCertificates.list({ search, page }),
    queryFn: () =>
      warrantyCertificatesApi.list({ search, page, page_size: DEFAULT_PAGE_SIZE }),
  });

  const issueMutation = useToastMutation({
    mutationFn: warrantyCertificatesApi.issue,
    successMessage: "Warranty certificate issued.",
    invalidateKeys: [queryKeys.warrantyCertificates.all],
  });

  const certificates = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Warranty Certificates"
        description="Issue warranty certificates for any product or equipment."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New certificate
          </Button>
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search certificates..."
        />
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : certificates.length === 0 ? (
        <EmptyState
          title="No warranty certificates"
          description="Create warranty certificates for completed work on any equipment."
          actionLabel="New certificate"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Reference</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Project</DataTableHead>
              <DataTableHead>Items</DataTableHead>
              <DataTableHead>Warranty until</DataTableHead>
              <DataTableHead>Status</DataTableHead>
              <DataTableHead>Actions</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {certificates.map((certificate) => (
                <DataTableRow key={certificate.id}>
                  <DataTableCell className="font-medium">
                    <Link
                      href={`${APP_ROUTES.warrantyCertificates}/${certificate.id}`}
                      className="text-indigo-600 hover:underline"
                    >
                      {certificate.reference_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{certificate.customer_name}</DataTableCell>
                  <DataTableCell>{certificate.project_name || "—"}</DataTableCell>
                  <DataTableCell>{certificate.items_summary || "—"}</DataTableCell>
                  <DataTableCell>{formatDate(certificate.warranty_end_date)}</DataTableCell>
                  <DataTableCell>
                    <Badge status={certificate.status} />
                  </DataTableCell>
                  <DataTableCell>
                    {certificate.status === "draft" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => issueMutation.mutate(certificate.id)}
                      >
                        Issue
                      </Button>
                    ) : null}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && certificates.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <Modal open={open} onClose={() => setOpen(false)} title="New warranty certificate" size="xl">
        <WarrantyCertificateForm onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function WarrantyCertificateForm({ onSuccess }: { onSuccess?: () => void }) {
  const [entity, setEntity] = useState("");
  const [customer, setCustomer] = useState("");
  const [serviceReport, setServiceReport] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [projectName, setProjectName] = useState("");
  const [attention, setAttention] = useState("");
  const [finishingDate, setFinishingDate] = useState("");
  const [lpo, setLpo] = useState("");
  const [pecRef, setPecRef] = useState("");
  const [workTitle, setWorkTitle] = useState("");
  const [workDescription, setWorkDescription] = useState("");
  const [warrantyMonths, setWarrantyMonths] = useState("6");
  const [items, setItems] = useState<WarrantyItemInput[]>([
    { product_name: "", specification: "", identifier: "", location: "", site_reference: "" },
  ]);

  const { data: reportsData } = useQuery({
    queryKey: queryKeys.serviceReports.list({ page_size: 100 }),
    queryFn: () => serviceReportsApi.list({ page_size: 100 }),
  });

  const reports = reportsData?.results ?? [];

  const mutation = useToastMutation({
    mutationFn: () => {
      const payload = buildWarrantyItemsPayload(items);
      if (payload.length === 0 || payload.some((item) => !item.product_name)) {
        throw new Error("Add at least one product with a name.");
      }
      return warrantyCertificatesApi.create({
        entity,
        customer,
        service_report: serviceReport || undefined,
        certificate_date: date,
        project_name: projectName,
        attention_person: attention,
        finishing_date: finishingDate || undefined,
        customer_lpo: lpo,
        service_report_reference: pecRef,
        work_title: workTitle,
        work_description: workDescription,
        warranty_months: Number(warrantyMonths),
        items: payload,
      });
    },
    successMessage: "Warranty certificate created.",
    invalidateKeys: [queryKeys.warrantyCertificates.all],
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
        <div className="space-y-2 sm:col-span-2">
          <Label>Link service report (optional)</Label>
          <Select
            value={serviceReport}
            onChange={(e) => setServiceReport(e.target.value)}
          >
            <option value="">None</option>
            {reports.map((report) => (
              <option key={report.id} value={report.id}>
                {report.reference_number} — {report.customer_name}
              </option>
            ))}
          </Select>
        </div>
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
          <Input
            value={workTitle}
            onChange={(e) => setWorkTitle(e.target.value)}
            placeholder="e.g. Motor overhauling works"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Work description</Label>
          <Textarea
            value={workDescription}
            onChange={(e) => setWorkDescription(e.target.value)}
            placeholder="Describe the work performed..."
          />
        </div>
      </div>

      <WarrantyItemsEditor items={items} onChange={setItems} />

      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>
          Create certificate
        </Button>
      </div>
    </form>
  );
}
