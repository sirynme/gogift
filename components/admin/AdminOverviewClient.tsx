"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  DollarSign,
  Receipt,
  Ticket,
  UserCheck,
  Users,
} from "lucide-react";
import type { ChartPoint } from "@/components/admin/OverviewCharts";
import { formatRawMoney } from "@/lib/currency";

const LazyOverviewCharts = dynamic(
  () => import("@/components/admin/OverviewCharts"),
  {
    ssr: false,
    loading: () => (
      <div className="h-72 w-full animate-pulse rounded-2xl bg-slate-100" />
    ),
  }
);

export interface OverviewData {
  kpis: {
    totalUsers: number;
    loggedInUsers: number;
    loginsLast24h: number;
    totalOrders: number;
    totalRevenue: number;
    activeVouchers: number;
    pendingInquiries: number;
  };
  chartSeries: ChartPoint[];
  recentLogs: Array<{
    id: string;
    email: string;
    role: string;
    action: "login" | "logout" | "failed_login";
    ipAddress: string;
    createdAt: string;
  }>;
}

export function AdminOverviewClient({ data }: { data: OverviewData }) {
  const cards = [
    {
      label: "Total Users",
      value: String(data.kpis.totalUsers),
      icon: Users,
      tone: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Currently Logged In",
      value: String(data.kpis.loggedInUsers),
      icon: UserCheck,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Logins (Last 24h)",
      value: String(data.kpis.loginsLast24h),
      icon: Activity,
      tone: "bg-sky-50 text-sky-700",
    },
    {
      label: "Total Orders",
      value: String(data.kpis.totalOrders),
      icon: Receipt,
      tone: "bg-rose-50 text-rose-700",
    },
    {
      label: "Total Revenue",
      value: formatRawMoney(data.kpis.totalRevenue, "USD"),
      icon: DollarSign,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Active Vouchers",
      value: String(data.kpis.activeVouchers),
      icon: Ticket,
      tone: "bg-violet-50 text-violet-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Platform Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Real-time monitoring of user sessions, logins, gift card orders, and voucher balances.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>

      {/* 7-Day Activity Chart */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              7-Day Logins &amp; Orders Activity
            </h2>
            <p className="text-xs text-slate-500">Daily successful sign-ins vs completed orders</p>
          </div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
          >
            <span>Inspect All Users</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <LazyOverviewCharts data={data.chartSeries} />
      </section>

      {/* Recent Login Activity */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Recent Authentication Activity
          </h2>
          <Link
            href="/admin/logs"
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
          >
            <span>Full Audit Log</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Action</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">IP Address</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 pr-4 font-medium text-slate-900">{log.email}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        log.action === "login"
                          ? "bg-emerald-100 text-emerald-800"
                          : log.action === "logout"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 pr-4 capitalize text-slate-600">{log.role}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-600">{log.ipAddress}</td>
                  <td className="py-3 text-xs text-slate-600">
                    {new Date(log.createdAt).toLocaleString()}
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
