"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus, Upload } from "lucide-react";

import { CustomerForm } from "@/components/customers/customer-form";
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
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { customersApi } from "@/lib/api/customers";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.customers.list({ search, page }),
    queryFn: () =>
      customersApi.list({ search, page, page_size: DEFAULT_PAGE_SIZE }),
  });

  const customers = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage customer profiles, TRN, and contact details."
        actions={
          <div className="flex gap-2">
            <Link
              href={APP_ROUTES.customerImport}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-4 w-4" />
              Import Excel
            </Link>
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Add customer
            </Button>
          </div>
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by name, code, TRN..."
        />
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers yet"
          description="Add your first customer to start creating quotations and invoices."
          actionLabel="Add customer"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Code</DataTableHead>
              <DataTableHead>Name</DataTableHead>
              <DataTableHead>TRN</DataTableHead>
              <DataTableHead>Phone</DataTableHead>
              <DataTableHead>City</DataTableHead>
              <DataTableHead>Status</DataTableHead>
              <DataTableHead>Added</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {customers.map((customer) => (
                <DataTableRow key={customer.id}>
                  <DataTableCell>
                    <Link href={`${APP_ROUTES.customers}/${customer.id}`} className="text-indigo-600 hover:underline">
                      {customer.customer_code || "—"}
                    </Link>
                  </DataTableCell>
                  <DataTableCell className="font-medium">
                    <Link href={`${APP_ROUTES.customers}/${customer.id}`} className="hover:text-indigo-600">
                      {customer.name}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{customer.trn || "—"}</DataTableCell>
                  <DataTableCell>{customer.phone || "—"}</DataTableCell>
                  <DataTableCell>{customer.city || "—"}</DataTableCell>
                  <DataTableCell>
                    <Badge status={customer.status} />
                  </DataTableCell>
                  <DataTableCell>{formatDate(customer.created_at)}</DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && customers.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add customer"
        description="Create a new customer record for your tenant."
        size="lg"
      >
        <CustomerForm onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}
