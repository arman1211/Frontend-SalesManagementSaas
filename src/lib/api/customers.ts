import {
  createOne,
  fetchList,
  fetchOne,
  postAction,
  removeOne,
  updateOne,
} from "@/lib/api/helpers";
import type {
  CompanyEntity,
  Customer,
  CustomerDetail,
  CustomerOverview,
  ListParams,
  PaginatedResponse,
} from "@/types/api";

export const customersApi = {
  list: (params?: ListParams) =>
    fetchList<Customer>("/customers/", params),
  get: (id: string) => fetchOne<CustomerDetail>(`/customers/${id}/`),
  create: (payload: Partial<CustomerDetail>) =>
    createOne<CustomerDetail, Partial<CustomerDetail>>("/customers/", payload),
  update: (id: string, payload: Partial<CustomerDetail>) =>
    updateOne<CustomerDetail, Partial<CustomerDetail>>(
      `/customers/${id}/`,
      payload,
    ),
  delete: (id: string) => removeOne(`/customers/${id}/`),
  history: (id: string) => fetchOne<CustomerOverview>(`/customers/${id}/history/`),
};

export const entitiesApi = {
  list: () => fetchList<CompanyEntity>("/tenants/entities/", { page_size: 100 }),
};

export type { PaginatedResponse };
