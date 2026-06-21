import type { LineItem } from "@/types/api";
import { formatCurrency } from "@/lib/format";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
} from "@/components/ui/data-table";

export function LineItemsTable({ items }: { items: LineItem[] }) {
  if (!items.length) return null;
  return (
    <DataTable>
      <table className="min-w-full">
        <DataTableHeader>
          <DataTableHead>#</DataTableHead>
          <DataTableHead>Description</DataTableHead>
          <DataTableHead className="text-right">Unit price</DataTableHead>
          <DataTableHead className="text-right">Qty</DataTableHead>
          <DataTableHead className="text-right">Total</DataTableHead>
        </DataTableHeader>
        <DataTableBody>
          {items.map((item, index) => (
            <DataTableRow key={item.id ?? index}>
              <DataTableCell>{item.serial_number ?? index + 1}</DataTableCell>
              <DataTableCell className="whitespace-pre-wrap">{item.description}</DataTableCell>
              <DataTableCell className="text-right">
                {formatCurrency(item.unit_price)}
              </DataTableCell>
              <DataTableCell className="text-right">{item.quantity}</DataTableCell>
              <DataTableCell className="text-right">
                {formatCurrency(item.line_total ?? Number(item.unit_price) * Number(item.quantity))}
              </DataTableCell>
            </DataTableRow>
          ))}
        </DataTableBody>
      </table>
    </DataTable>
  );
}
