"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  ShoppingBag,
  Ticket,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatMoney, formatRawMoney } from "@/lib/currency";
import type { CurrencyCode } from "@/lib/constants";

interface CompletedOrder {
  id: string;
  orderNumber: string;
  customerEmail: string;
  voucherCodesApplied: string[];
  voucherDiscount: number;
  totalAmount: number;
  amountPaid: number;
  currency: CurrencyCode;
  createdAt: string;
  items: Array<{
    name: string;
    brand: string;
    amount: number;
    quantity: number;
    deliveryType: string;
    recipientEmail: string;
    greetingMessage: string;
    issuedCode: string;
  }>;
}

export function CheckoutPageClient() {
  const {
    items,
    vouchers,
    currency,
    user,
    subtotalUsd,
    voucherAppliedUsd,
    remainingPayableUsd,
    clearCart,
    clearVouchers,
  } = useCart();

  const [customerEmailInput, setCustomerEmailInput] = useState<string | null>(null);
  const customerEmail = customerEmailInput ?? user?.email ?? "";
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (items.length === 0) {
      setErrorMsg("Your gift bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerEmail: customerEmail.trim().toLowerCase(),
          currency,
          items: items.map((i) => ({
            giftCardId: i.giftCardId,
            amount: i.amount,
            quantity: i.quantity,
            deliveryType: i.deliveryType,
            recipientEmail: i.recipientEmail,
            greetingMessage: i.greetingMessage,
            greetingTheme: i.greetingTheme,
          })),
          vouchers: vouchers.map((v) => ({
            code: v.code,
            pin: v.pin,
          })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        order?: CompletedOrder;
      };

      if (!res.ok || !data.order) {
        setErrorMsg(data.error || "Unable to complete checkout.");
        return;
      }

      setCompletedOrder(data.order);
      clearCart();
      clearVouchers();
    } catch {
      setErrorMsg("Network error while placing your order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-md sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Order Confirmed
              </p>
              <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Your Gift Cards Are Ready!
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Order Number</p>
              <p className="font-mono font-bold text-slate-900">{completedOrder.orderNumber}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Voucher Credit Used</p>
              <p className="font-bold text-emerald-700">
                {formatRawMoney(completedOrder.voucherDiscount, "USD")}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Paid via Card</p>
              <p className="font-bold text-slate-900">
                {formatRawMoney(completedOrder.amountPaid, "USD")}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Issued Digital Gift Card Codes
            </h2>
            {completedOrder.items.map((item, idx) => (
              <div
                key={`${item.issuedCode}-${idx}`}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-display text-base font-bold text-slate-900">
                    {item.name} ({item.quantity} × ${item.amount})
                  </p>
                  <p className="text-xs text-slate-600">
                    Sent to {item.recipientEmail} via {item.deliveryType.toUpperCase()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <code className="rounded-xl border border-indigo-200 bg-white px-3 py-2 font-mono text-sm font-bold text-indigo-800">
                    {item.issuedCode}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.issuedCode)}
                    aria-label={`Copy code ${item.issuedCode}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  {copiedCode === item.issuedCode && (
                    <span className="text-xs font-bold text-emerald-700">Copied</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {user && (
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                View in My Dashboard
              </Link>
            )}
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
            >
              Shop More Gift Cards
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
          Secure Digital Delivery
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Checkout</h1>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-slate-900">
            No items ready for checkout
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a gift card from our catalog to begin checkout.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            Browse Gift Cards
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handlePlaceOrder}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 space-y-6"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                1. Confirmation &amp; Billing Email
              </h2>
              <label
                htmlFor="checkout-email-input"
                className="mt-3 block text-xs font-semibold text-slate-700"
              >
                Email for order receipt <span className="text-rose-600">*</span>
              </label>
              <input
                id="checkout-email-input"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="border-t border-slate-200 pt-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                2. Payment &amp; Voucher Coverage
              </h2>

              {remainingPayableUsd === 0 ? (
                <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  <p className="font-bold">100% Covered by GoGift.cash Voucher Credit</p>
                  <p className="mt-1 text-xs">
                    No card payment is needed. Your stacked voucher balance covers the full order.
                  </p>
                </div>
              ) : (
                <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                      <span>Instant Demo Card Settlement</span>
                    </span>
                    <span className="text-rose-700">
                      {formatMoney(remainingPayableUsd, currency)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {voucherAppliedUsd > 0
                      ? `Your vouchers cover ${formatMoney(voucherAppliedUsd, currency)}. Remaining balance settles automatically on order confirmation.`
                      : "Enter your receipt email above and confirm to receive instant digital gift codes."}
                  </p>
                </div>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? "Processing Order..."
                  : `Complete Order (${formatMoney(remainingPayableUsd, currency)})`}
              </span>
            </button>
          </form>

          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 h-fit space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Order Breakdown</h2>
            <ul className="divide-y divide-slate-100">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="truncate text-xs text-slate-600">To: {item.recipientEmail}</p>
                  </div>
                  <span className="shrink-0 font-bold text-slate-900">
                    {formatMoney(item.amount * item.quantity, currency)}
                  </span>
                </li>
              ))}
            </ul>

            {vouchers.length > 0 && (
              <div className="rounded-2xl bg-emerald-50 p-3.5 text-xs text-emerald-900 space-y-1">
                <p className="flex items-center gap-1.5 font-bold">
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  <span>Applied Vouchers ({vouchers.length})</span>
                </p>
                {vouchers.map((v) => (
                  <p key={v.code} className="font-mono">
                    {v.code}: {formatMoney(v.remainingBalance, currency)}
                  </p>
                ))}
              </div>
            )}

            <div className="border-t border-slate-200 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatMoney(subtotalUsd, currency)}</span>
              </div>
              {voucherAppliedUsd > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Voucher Discount</span>
                  <span>-{formatMoney(voucherAppliedUsd, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-1">
                <span>Total Due</span>
                <span>{formatMoney(remainingPayableUsd, currency)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
