"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToastMutation } from "@/hooks/use-app-query";
import { tenantApi } from "@/lib/api/settings";
import { queryKeys } from "@/lib/query-keys";

export default function SettingsPage() {
  const { data: tenant, isLoading } = useQuery({
    queryKey: queryKeys.tenant,
    queryFn: tenantApi.get,
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!tenant) return null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Company settings"
        description="Manage company profile, TRN, bank details, and default document terms."
      />
      <SettingsForm tenant={tenant} />
    </div>
  );
}

function SettingsForm({ tenant }: { tenant: Awaited<ReturnType<typeof tenantApi.get>> }) {
  const [form, setForm] = useState({
    legal_name: tenant.legal_name,
    trn: tenant.trn,
    email: tenant.email,
    phone: tenant.phone,
    address_line_1: tenant.address_line_1,
    address_line_2: tenant.address_line_2,
    city: tenant.city,
    country: tenant.country,
    bank_name: tenant.bank_name,
    bank_account_name: tenant.bank_account_name,
    bank_account_number: tenant.bank_account_number,
    bank_iban: tenant.bank_iban,
    default_payment_terms_days: String(tenant.default_payment_terms_days),
    default_payment_terms_text: tenant.default_payment_terms_text,
    default_terms_and_conditions: tenant.default_terms_and_conditions,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const mutation = useToastMutation({
    mutationFn: async () => {
      if (logoFile) {
        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => formData.append(key, value));
        formData.append("logo", logoFile);
        return tenantApi.updateWithLogo(formData);
      }
      return tenantApi.update({
        ...form,
        default_payment_terms_days: Number(form.default_payment_terms_days),
      });
    },
    successMessage: "Company settings saved.",
    invalidateKeys: [queryKeys.tenant],
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Company profile</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Legal name</Label>
            <Input value={form.legal_name} onChange={(e) => set("legal_name", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>TRN</Label>
            <Input value={form.trn} onChange={(e) => set("trn", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Address line 1</Label>
            <Input value={form.address_line_1} onChange={(e) => set("address_line_1", e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Address line 2</Label>
            <Input value={form.address_line_2} onChange={(e) => set("address_line_2", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>City</Label>
            <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Country</Label>
            <Input value={form.country} onChange={(e) => set("country", e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Company logo</Label>
            <Input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Bank details</h2>
        <p className="mt-1 text-sm text-slate-500">Shown on invoice PDF footers for payment instructions.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Bank name</Label>
            <Input value={form.bank_name} onChange={(e) => set("bank_name", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Account name</Label>
            <Input value={form.bank_account_name} onChange={(e) => set("bank_account_name", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Account number</Label>
            <Input value={form.bank_account_number} onChange={(e) => set("bank_account_number", e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>IBAN</Label>
            <Input value={form.bank_iban} onChange={(e) => set("bank_iban", e.target.value)} />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Default terms</h2>
        <div className="mt-4 grid gap-4">
          <div className="space-y-2 sm:max-w-xs">
            <Label>Default payment terms (days)</Label>
            <Input
              type="number"
              value={form.default_payment_terms_days}
              onChange={(e) => set("default_payment_terms_days", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Payment terms text (invoices)</Label>
            <Textarea
              rows={3}
              value={form.default_payment_terms_text}
              onChange={(e) => set("default_payment_terms_text", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Terms &amp; conditions (quotations)</Label>
            <Textarea
              rows={5}
              value={form.default_terms_and_conditions}
              onChange={(e) => set("default_terms_and_conditions", e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>Save settings</Button>
      </div>
    </form>
  );
}
