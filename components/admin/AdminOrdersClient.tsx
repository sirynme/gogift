"use client";

import React from "react";
import { Building2, Receipt } from "lucide-react";
import { formatRawMoney } from "@/lib/currency";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerEmail: string;
  itemCount: number;
  voucherDiscount: number;
  totalAmount: number;
  amountPaid: number;
  status: string;
  createdAt: string;
}

export interface AdminInquiryRow {
  id: string;
  fullName: string;
  company: string;
  email: string;
  estimatedVolume: string;
  message: string;
  status: string;
  createdAt: string;
}

export function AdminOrdersClient({
  orders,
  inquiries,
}: {
  orders: AdminOrderRow[];
  inquiries: AdminInquiryRow[];
}) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Orders &amp; B2B Inquiries
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review all customer gift card purchases, voucher redemptions, and corporate requests.
        </p>
      </div>

      {/* Orders Table */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
          <Receipt className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Customer Orders ({orders.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer Email</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Voucher Used</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-slate-700">{o.customerEmail}</td>
                  <td className="px-4 py-3 font-semibold">{o.itemCount}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {formatRawMoney(o.totalAmount, "USD")}
                  </td>
                  <td className="px-4 py-3 text-emerald-700 font-semibold">
                    {formatRawMoney(o.voucherDiscount, "USD")}
                  </td>
                  <td className="px-4 py-3">{formatRawMoney(o.amountPaid, "USD")}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold capitalize text-emerald-800">
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                    {new Date(o.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Corporate B2B Inquiries */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
          <Building2 className="h-5 w-5 text-rose-600" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Corporate Inquiries ({inquiries.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Est. Volume</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inquiries.map((inq) => (
                <tr key={inq.id}>
                  <td className="px-4 py-3 font-bold text-slate-900">{inq.company}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{inq.fullName}</p>
                    <p className="text-xs text-slate-600">{inq.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-indigo-700">
                    {inq.estimatedVolume}
                  </td>
                  <td className="max-w-sm truncate px-4 py-3 text-xs text-slate-600">
                    {inq.message}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold capitalize text-indigo-700">
                      {inq.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
