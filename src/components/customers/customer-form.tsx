"use client";

import { useToastMutation } from "@/hooks/use-app-query";
import { customersApi } from "@/lib/api/customers";
import { queryKeys } from "@/lib/query-keys";
import type { CustomerDetail } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export function CustomerForm({
  onSuccess,
  initial,
  customerId,
}: {
  onSuccess?: () => void;
  initial?: CustomerDetail;
  customerId?: string;
}) {
  const [form, setForm] = useState({
    customer_code: initial?.customer_code ?? "",
    name: initial?.name ?? "",
    trn: initial?.trn ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    address_line_1: initial?.address_line_1 ?? "",
    address_line_2: initial?.address_line_2 ?? "",
    city: initial?.city ?? "Abu Dhabi",
    country: initial?.country ?? "UAE",
    notes: initial?.notes ?? "",
  });

  const mutation = useToastMutation({
    mutationFn: () =>
      customerId
        ? customersApi.update(customerId, form)
        : customersApi.create(form),
    successMessage: customerId ? "Customer updated." : "Customer created successfully.",
    invalidateKeys: customerId
      ? [queryKeys.customers.all, queryKeys.customers.detail(customerId)]
      : [queryKeys.customers.all],
    onSuccess: () => onSuccess?.(),
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Customer code</Label>
          <Input
            placeholder="1101"
            value={form.customer_code}
            onChange={(e) => set("customer_code", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Company name *</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>TRN</Label>
          <Input value={form.trn} onChange={(e) => set("trn", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Email</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Address line 1</Label>
          <Input
            value={form.address_line_1}
            onChange={(e) => set("address_line_1", e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Address line 2</Label>
          <Input
            value={form.address_line_2}
            onChange={(e) => set("address_line_2", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>City</Label>
          <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Country</Label>
          <Input
            value={form.country}
            onChange={(e) => set("country", e.target.value)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Notes</Label>
          <Textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" isLoading={mutation.isPending}>
          {customerId ? "Save changes" : "Save customer"}
        </Button>
      </div>
    </form>
  );
}
