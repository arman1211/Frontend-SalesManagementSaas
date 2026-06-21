# Sales Management SaaS — Frontend

Next.js frontend with Tailwind CSS, TanStack Query, Sonner toasts, and JWT auth.

## Quick Start

```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

- App: http://localhost:3000
- Backend: http://127.0.0.1:8000

## Features

| Page | Features |
|------|----------|
| **Dashboard** | KPIs, quotation pipeline, top debtors, recent invoices |
| **Customers** | List, search, add customer modal |
| **Quotations** | List, create with line items, convert to invoice |
| **Invoices** | List, filters (all/unpaid/overdue), create, finalize |
| **Service Reports** | List, create, mark complete |
| **Credit Notes** | List, create from invoice, issue |
| **Payments** | List, record payment against invoice |
| **Reports** | Aging, VAT, collections, sales, account statement |

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS 4
- TanStack Query
- Axios (JWT + auto refresh)
- Sonner (toast notifications)
- React Hook Form + Zod

## Project Structure

```
src/
├── app/(auth)/          # Login, register
├── app/(dashboard)/     # All protected pages
├── components/
│   ├── auth/
│   ├── customers/
│   ├── forms/
│   ├── layout/          # Sidebar, page header
│   └── ui/              # Button, table, modal, etc.
├── hooks/auth/
├── lib/api/             # API clients
├── providers/           # Query, auth, toasts
└── types/
```

## UX

- Responsive sidebar (mobile drawer)
- Toast on all success/error actions
- Loading skeletons and empty states
- Modal forms for create actions
- Status badges for payment/document states
