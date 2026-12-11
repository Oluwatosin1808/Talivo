"use client";

import { useQuery } from "convex/react";

import { PaymentStatusBadge } from "@/components/app/status-badge";
import { PageHeader } from "@/components/app/page-header";
import { formatDate, formatNaira } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";

const providerLabels: Record<string, string> = {
  mock: "Mock provider",
  paystack: "Paystack",
  off_platform: "Off-platform record",
};

export default function AdminPaymentsPage() {
  const payments = useQuery(api.admin.listPayments);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Payments"
        description="Every payment record. Talivo never holds funds — these rows track what was agreed and settled."
      />

      {payments === undefined ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-24 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[13.5px] text-muted">
          No payment records yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {payments.map(({ payment, gigTitle, client, worker }) => (
            <li
              key={payment._id}
              className="rounded-card border border-line bg-card p-5 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="tnum text-[15px] font-semibold text-ink">
                    {formatNaira(payment.amountKobo)}{" "}
                    <span className="text-[13px] font-normal text-muted">
                      · {gigTitle}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {client.email || client.name} → {worker.email || worker.name}
                  </p>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {payment.provider !== undefined
                      ? (providerLabels[payment.provider] ?? payment.provider)
                      : "Off-platform record"}
                    {payment.providerRef ? ` · ref ${payment.providerRef}` : ""} ·
                    created {formatDate(payment.createdAt)}
                    {payment.paidAt !== undefined
                      ? ` · paid ${formatDate(payment.paidAt)}`
                      : ""}
                    {payment.confirmedAt !== undefined
                      ? ` · confirmed ${formatDate(payment.confirmedAt)}`
                      : ""}
                  </p>
                </div>
                <PaymentStatusBadge status={payment.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
