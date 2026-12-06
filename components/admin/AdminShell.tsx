"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutDashboard,
  Receipt,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Users & Sessions", icon: Users, exact: false },
  { href: "/admin/logs", label: "Login Logs", icon: Activity, exact: false },
  { href: "/admin/vouchers", label: "Vouchers", icon: Ticket, exact: false },
  { href: "/admin/orders", label: "Orders & B2B", icon: Receipt, exact: false },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-950 px-5 py-4 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold tracking-tight sm:text-base">
              GoGift.cash Admin Console
            </p>
            <p className="text-xs text-indigo-200">Signed in as {adminEmail}</p>
          </div>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[40px] items-center rounded-xl bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
        >
          View Storefront
        </Link>
      </div>

      {/* Mobile horizontal admin nav */}
      <nav aria-label="Admin sections mobile" className="mb-6 no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {ADMIN_LINKS.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition ${
                active
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="sticky top-24 space-y-1.5 rounded-3xl border border-slate-200 bg-white p-3 shadow-xs"
          >
            {ADMIN_LINKS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
