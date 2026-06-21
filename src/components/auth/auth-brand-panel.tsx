"use client";

import { Building2 } from "lucide-react";

export function AuthBrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-slate-900 lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.35),_transparent_45%)]" />
      <div className="relative">
        <div className="flex items-center gap-3 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-indigo-200">Sales Management</p>
            <p className="text-lg font-semibold">Paramount SaaS</p>
          </div>
        </div>
      </div>

      <div className="relative space-y-4 text-white">
        <h1 className="max-w-md text-3xl font-semibold leading-tight">
          Manage quotes, invoices, and payments in one place.
        </h1>
        <p className="max-w-md text-sm leading-6 text-slate-300">
          Replace spreadsheets with a secure web system built for UAE
          electromechanical and maintenance businesses.
        </p>
      </div>

      <p className="relative text-xs text-slate-400">
        VAT-ready · Multi-user · Account statements
      </p>
    </div>
  );
}
