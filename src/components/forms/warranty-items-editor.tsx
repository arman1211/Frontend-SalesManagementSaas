"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { WarrantyItemInput } from "@/types/api";

const EMPTY_ITEM: WarrantyItemInput = {
  product_name: "",
  specification: "",
  identifier: "",
  location: "",
  site_reference: "",
};

export function WarrantyItemsEditor({
  items,
  onChange,
}: {
  items: WarrantyItemInput[];
  onChange: (items: WarrantyItemInput[]) => void;
}) {
  const update = (index: number, field: keyof WarrantyItemInput, value: string) => {
    const next = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    onChange(next);
  };

  const addRow = () => {
    onChange([...items, { ...EMPTY_ITEM }]);
  };

  const removeRow = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-slate-900">Products / equipment covered</p>
        <p className="text-xs text-slate-500">
          Add any product type — motors, pumps, chillers, panels, HVAC units, etc.
        </p>
      </div>

      <div className="hidden gap-2 text-xs font-medium uppercase tracking-wide text-slate-500 lg:grid lg:grid-cols-12">
        <div className="lg:col-span-3">Product / equipment</div>
        <div className="lg:col-span-2">Specification</div>
        <div className="lg:col-span-2">ID / ref.</div>
        <div className="lg:col-span-2">Location</div>
        <div className="lg:col-span-2">Site / building</div>
        <div className="lg:col-span-1" />
      </div>

      {items.map((item, index) => (
        <div
          key={index}
          className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3 lg:grid-cols-12 lg:items-start"
        >
          <div className="lg:col-span-3">
            <Input
              placeholder="e.g. Motor, Chiller, Pump"
              value={item.product_name}
              onChange={(e) => update(index, "product_name", e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              placeholder="e.g. 445kW, 50 TR"
              value={item.specification ?? ""}
              onChange={(e) => update(index, "specification", e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              placeholder="Serial / asset no."
              value={item.identifier ?? ""}
              onChange={(e) => update(index, "identifier", e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              placeholder="Location"
              value={item.location ?? ""}
              onChange={(e) => update(index, "location", e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              placeholder="Site, tank, zone"
              value={item.site_reference ?? ""}
              onChange={(e) => update(index, "site_reference", e.target.value)}
            />
          </div>
          <div className="flex justify-end lg:col-span-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeRow(index)}
              disabled={items.length === 1}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" size="sm" onClick={addRow}>
        <Plus className="h-4 w-4" />
        Add item
      </Button>
    </div>
  );
}

export function buildWarrantyItemsPayload(items: WarrantyItemInput[]) {
  return items.map((item, index) => ({
    serial_number: index + 1,
    product_name: item.product_name.trim(),
    specification: item.specification?.trim() ?? "",
    identifier: item.identifier?.trim() ?? "",
    location: item.location?.trim() ?? "",
    site_reference: item.site_reference?.trim() ?? "",
  }));
}
