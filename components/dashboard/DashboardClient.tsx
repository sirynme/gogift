"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  PackageCheck,
  Settings,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import type { CurrencyCode } from "@/lib/constants";
import { CURRENCY_LABELS, SUPPORTED_CURRENCIES, formatRawMoney, isSupportedCurrency } from "@/lib/currency";
import { useCart } from "@/lib/cart-context";

export interface DashboardOrderDTO {
  id: string;
  orderNumber: string;
  customerEmail: string;
  voucherCodesApplied: string[];
  voucherDiscount: number;
  totalAmount: number;
  amountPaid: number;
  currency: CurrencyCode;
  status: string;
  createdAt: string;
  items: Array<{
    name: string;
    brand: string;
    slug: string;
    amount: number;
    quantity: number;
    deliveryType: string;
    recipientEmail: string;
    greetingMessage: string;
    issuedCode: string;
  }>;
}

export interface DashboardVoucherDTO {
  id: string;
  code: string;
  type: "global" | "super";
  initialAmount: number;
  remainingBalance: number;
  currency: CurrencyCode;
  status: string;
  expiresAt: string;
}

export function DashboardClient({
  user,
  orders,
  redeemedVouchers,
}: {
  user: SafeUser;
  orders: DashboardOrderDTO[];
  redeemedVouchers: DashboardVoucherDTO[];
}) {
  const { setCurrency, refreshUser } = useCart();
  const [revealedCodes, setRevealedCodes] = useState<Record<string, boolean>>({});
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [fullName, setFullName] = useState(user.fullName);
  const [prefCurrency, setPrefCurrency] = useState<CurrencyCode>(user.currency);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const toggleReveal = (key: string) => {
    setRevealedCodes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim(), currency: prefCurrency }),
      });
      if (res.ok) {
        setCurrency(prefCurrency);
        await refreshUser();
        setProfileMsg("Account settings saved.");
      } else {
        setProfileMsg("Unable to save settings.");
      }
    } catch {
      setProfileMsg("Network error saving settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            My GoGift.cash Vault
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Welcome back, {fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user.email} • Total sign-ins: <strong>{user.loginCount}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          )}
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
          >
            Shop Cards
          </Link>
          <Link
            href="/redeem"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-rose-600 px-4 text-sm font-bold text-white hover:bg-rose-700"
          >
            Redeem Voucher
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Orders & Issued Digital Gift Cards */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <PackageCheck className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Order History &amp; Digital Codes
              </h2>
            </div>

            {orders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
                <p className="text-sm font-semibold text-slate-800">No orders placed yet</p>
                <p className="mt-1 text-xs text-slate-600">
                  Gift cards you purchase or exchange with vouchers will appear here immediately.
                </p>
                <Link
                  href="/shop"
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white"
                >
                  Browse Gift Cards
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {orders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-slate-900">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-slate-600">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold capitalize text-emerald-800">
                          {order.status}
                        </span>
                        <p className="mt-1 text-sm font-extrabold text-slate-900">
                          Total: {formatRawMoney(order.totalAmount, "USD")}
                          {order.voucherDiscount > 0 && (
                            <span className="ml-1.5 text-xs font-semibold text-emerald-700">
                              (Voucher -{formatRawMoney(order.voucherDiscount, "USD")})
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-3">
                      {order.items.map((item, idx) => {
                        const key = `${order.id}-${idx}`;
                        const isRevealed = Boolean(revealedCodes[key]);
                        const masked = `${item.issuedCode.slice(0, 4)}-••••-••••-${item.issuedCode.slice(-4)}`;
                        return (
                          <li
                            key={key}
                            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div>
                              <p className="font-display text-sm font-bold text-slate-900">
                                {item.name} ({item.quantity} × ${item.amount})
                              </p>
                              <p className="text-xs text-slate-600">
                                Recipient: {item.recipientEmail} • {item.deliveryType.toUpperCase()}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <code className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-mono text-xs font-bold text-indigo-900">
                                {isRevealed ? item.issuedCode : masked}
                              </code>
                              <button
                                type="button"
                                onClick={() => toggleReveal(key)}
                                aria-label={isRevealed ? "Hide code" : "Reveal code"}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
                              >
                                {isRevealed ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopy(item.issuedCode)}
                                aria-label={`Copy ${item.issuedCode}`}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                              {copiedCode === item.issuedCode && (
                                <span className="text-xs font-bold text-emerald-700">Copied</span>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Redeemed Vouchers */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Ticket className="h-5 w-5 text-rose-600" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Redeemed Vouchers
              </h2>
            </div>

            {redeemedVouchers.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                Vouchers you redeem while signed in will be tracked here.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Code</th>
                      <th className="py-2.5 pr-4">Type</th>
                      <th className="py-2.5 pr-4">Initial</th>
                      <th className="py-2.5 pr-4">Remaining</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {redeemedVouchers.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3 pr-4 font-mono font-bold text-slate-900">{v.code}</td>
                        <td className="py-3 pr-4 capitalize text-slate-600">{v.type}</td>
                        <td className="py-3 pr-4">{formatRawMoney(v.initialAmount, "USD")}</td>
                        <td className="py-3 pr-4 font-semibold text-emerald-700">
                          {formatRawMoney(v.remainingBalance, "USD")}
                        </td>
                        <td className="py-3 capitalize text-slate-700">
                          {v.status.replace("_", " ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right: Account Settings */}
        <aside className="lg:col-span-4">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">Account Settings</h2>
            </div>

            <div>
              <label htmlFor="dash-fullname" className="block text-xs font-bold text-slate-700">
                Full Name
              </label>
              <input
                id="dash-fullname"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="dash-currency" className="block text-xs font-bold text-slate-700">
                Default Currency
              </label>
              <select
                id="dash-currency"
                value={prefCurrency}
                onChange={(e) => {
                  if (isSupportedCurrency(e.target.value)) {
                    setPrefCurrency(e.target.value);
                  }
                }}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {CURRENCY_LABELS[c].label}
                  </option>
                ))}
              </select>
            </div>

            {profileMsg && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{profileMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Settings"}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
