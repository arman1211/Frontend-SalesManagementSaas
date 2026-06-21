"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import type { LineItemInput } from "@/types/api";

export function LineItemsEditor({
  items,
  onChange,
}: {
  items: LineItemInput[];
  onChange: (items: LineItemInput[]) => void;
}) {
  const update = (index: number, field: keyof LineItemInput, value: string | number) => {
    const next = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    onChange(next);
  };

  const addRow = () => {
    onChange([
      ...items,
      { description: "", unit_price: 0, quantity: 1 },
    ]);
  };

  const removeRow = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unit_price) * Number(item.quantity),
    0,
  );

  return (
    <div className="space-y-3">
      <div className="hidden grid-cols-12 gap-2 text-xs font-medium uppercase tracking-wide text-slate-500 sm:grid">
        <div className="col-span-6">Description</div>
        <div className="col-span-2">Unit price</div>
        <div className="col-span-2">Qty</div>
        <div className="col-span-2 text-right">Total</div>
      </div>

      {items.map((item, index) => {
        const lineTotal = Number(item.unit_price) * Number(item.quantity);
        return (
          <div
            key={index}
            className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3 sm:grid-cols-12 sm:items-start"
          >
            <div className="sm:col-span-6">
              <Input
                placeholder="Work description"
                value={item.description}
                onChange={(e) => update(index, "description", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={item.unit_price}
                onChange={(e) =>
                  update(index, "unit_price", parseFloat(e.target.value) || 0)
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                type="number"
                min="0"
                step="0.01"
                value={item.quantity}
                onChange={(e) =>
                  update(index, "quantity", parseFloat(e.target.value) || 0)
                }
              />
            </div>
            <div className="flex items-center justify-between sm:col-span-2 sm:justify-end">
              <span className="text-sm font-medium text-slate-700 sm:text-right">
                {formatCurrency(lineTotal)}
              </span>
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
        );
      })}

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <Plus className="h-4 w-4" />
          Add line
        </Button>
        <p className="text-sm text-slate-600">
          Subtotal:{" "}
          <span className="font-semibold text-slate-900">
            {formatCurrency(subtotal)}
          </span>
        </p>
      </div>
    </div>
  );
}
