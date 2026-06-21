"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus } from "lucide-react";

import {
  CustomerSelect,
  EntitySelect,
} from "@/components/forms/entity-customer-select";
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
import { Textarea } from "@/components/ui/textarea";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { serviceReportsApi } from "@/lib/api/operations";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function ServiceReportsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.serviceReports.list({ search, page }),
    queryFn: () =>
      serviceReportsApi.list({ search, page, page_size: DEFAULT_PAGE_SIZE }),
  });

  const completeMutation = useToastMutation({
    mutationFn: serviceReportsApi.complete,
    successMessage: "Service report marked as completed.",
    invalidateKeys: [queryKeys.serviceReports.all],
  });

  const reports = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Service Reports"
        description="Work completion reports for finished jobs."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New report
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
          placeholder="Search reports..."
        />
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No service reports"
          description="Document completed work for your customers."
          actionLabel="New report"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Reference</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Date</DataTableHead>
              <DataTableHead>Job status</DataTableHead>
              <DataTableHead>Status</DataTableHead>
              <DataTableHead>Actions</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {reports.map((report) => (
                <DataTableRow key={report.id}>
                  <DataTableCell className="font-medium">
                    <Link href={`${APP_ROUTES.serviceReports}/${report.id}`} className="text-indigo-600 hover:underline">
                      {report.reference_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{report.customer_name}</DataTableCell>
                  <DataTableCell>{formatDate(report.report_date)}</DataTableCell>
                  <DataTableCell>
                    <Badge status={report.job_status} />
                  </DataTableCell>
                  <DataTableCell>
                    <Badge status={report.status} />
                  </DataTableCell>
                  <DataTableCell>
                    {report.status === "draft" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => completeMutation.mutate(report.id)}
                      >
                        Complete
                      </Button>
                    ) : null}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && reports.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <Modal open={open} onClose={() => setOpen(false)} title="New service report" size="lg">
        <ServiceReportForm onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function ServiceReportForm({ onSuccess }: { onSuccess?: () => void }) {
  const [entity, setEntity] = useState("");
  const [customer, setCustomer] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [lpo, setLpo] = useState("");
  const [drn, setDrn] = useState("");
  const [equipment, setEquipment] = useState("");
  const [work, setWork] = useState("");
  const [site, setSite] = useState("");
  const [technician, setTechnician] = useState("");

  const mutation = useToastMutation({
    mutationFn: () =>
      serviceReportsApi.create({
        entity,
        customer,
        report_date: date,
        customer_lpo: lpo,
        drn,
        equipment_details: equipment,
        work_description: work,
        site_location: site,
        technician_name: technician,
        job_status: "operational",
      }),
    successMessage: "Service report created.",
    invalidateKeys: [queryKeys.serviceReports.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <EntitySelect value={entity} onChange={setEntity} />
        <CustomerSelect value={customer} onChange={setCustomer} />
        <div className="space-y-2">
          <Label>Report date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Customer LPO</Label>
          <Input value={lpo} onChange={(e) => setLpo(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>DRN</Label>
          <Input value={drn} onChange={(e) => setDrn(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Equipment details</Label>
          <Textarea value={equipment} onChange={(e) => setEquipment(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Work description</Label>
          <Textarea value={work} onChange={(e) => setWork(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Site location</Label>
          <Input value={site} onChange={(e) => setSite(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Technician</Label>
          <Input value={technician} onChange={(e) => setTechnician(e.target.value)} />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>
          Create report
        </Button>
      </div>
    </form>
  );
}
