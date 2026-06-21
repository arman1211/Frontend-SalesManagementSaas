"use client";

import { useQuery } from "@tanstack/react-query";

import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { customersApi, entitiesApi } from "@/lib/api/customers";
import { queryKeys } from "@/lib/query-keys";

export function EntitySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { data } = useEntities();
  const entities = data?.results ?? [];

  return (
    <div className="space-y-2">
      <Label>Company entity</Label>
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select entity</option>
        {entities.map((entity) => (
          <option key={entity.id} value={entity.id}>
            {entity.name}
          </option>
        ))}
      </Select>
    </div>
  );
}

export function CustomerSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { data } = useCustomersList();
  const customers = data?.results ?? [];

  return (
    <div className="space-y-2">
      <Label>Customer</Label>
      <Select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select customer</option>
        {customers.map((customer) => (
          <option key={customer.id} value={customer.id}>
            {customer.name}
          </option>
        ))}
      </Select>
    </div>
  );
}

export function useEntities() {
  return useQuery({
    queryKey: queryKeys.entities,
    queryFn: () => entitiesApi.list(),
  });
}

export function useCustomersList() {
  return useQuery({
    queryKey: queryKeys.customers.list({ page_size: 200 }),
    queryFn: () => customersApi.list({ page_size: 200 }),
  });
}
