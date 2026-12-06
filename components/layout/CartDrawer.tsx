"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, Ticket } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/currency";

export function CartDrawer() {
  const {
    items,
    vouchers,
    currency,
    cartOpen,
    setCartOpen,
    removeFromCart,
    updateQuantity,
    subtotalUsd,
    voucherBalanceUsd,
    voucherAppliedUsd,
    remainingPayableUsd,
  } = useCart();

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button
        type="button"
        aria-label="Close cart backdrop"
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">Your Gift Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close gift bag"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {vouchers.length > 0 && (
            <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-800">
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Redemption Balance Ready</span>
              </div>
              <p className="mt-1 text-sm font-bold text-indigo-950">
                {formatMoney(voucherBalanceUsd, currency)} across {vouchers.length} voucher
                {vouchers.length > 1 ? "s" : ""}
              </p>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="font-display text-base font-semibold text-slate-900">
                Your gift bag is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate-600">
                Explore 24+ top global gift cards with free personalized greeting cards.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Browse Gift Cards
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-slate-900">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {formatMoney(item.amount, currency)} • {item.deliveryType.toUpperCase()} to{" "}
                        <span className="font-medium text-slate-800">{item.recipientEmail}</span>
                      </p>
                      {item.greetingMessage && (
                        <p className="mt-1.5 line-clamp-2 rounded-lg bg-white px-2.5 py-1.5 text-xs italic text-slate-600 border border-slate-200">
                          “{item.greetingMessage}”
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-l-xl text-slate-700 hover:bg-slate-100"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-[2.25rem] text-center text-sm font-semibold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-r-xl text-slate-700 hover:bg-slate-100"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="font-display text-sm font-bold text-slate-900">
                      {formatMoney(item.amount * item.quantity, currency)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatMoney(subtotalUsd, currency)}</span>
              </div>
              {voucherAppliedUsd > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Voucher Credit Applied</span>
                  <span className="font-semibold">-{formatMoney(voucherAppliedUsd, currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Due at Checkout</span>
                <span>{formatMoney(remainingPayableUsd, currency)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
