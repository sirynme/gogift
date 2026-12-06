"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Ticket, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/currency";
import { GiftCardArtwork } from "@/components/ui/GiftCardArtwork";

export function CartPageClient() {
  const {
    items,
    vouchers,
    currency,
    updateQuantity,
    removeFromCart,
    removeVoucher,
    subtotalUsd,
    voucherBalanceUsd,
    voucherAppliedUsd,
    remainingPayableUsd,
  } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Review Your Gifts
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
            Shopping Cart
          </h1>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center text-sm font-bold text-indigo-700 hover:text-indigo-800"
        >
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ShoppingBag className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Browse 24+ top global gift cards or apply a Super Gift Card voucher on our Redeem page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              Browse Gift Cards
            </Link>
            <Link
              href="/redeem"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
            >
              Redeem a Voucher
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="w-full sm:w-44 shrink-0">
                  <GiftCardArtwork
                    name={item.name}
                    logoText={item.logoText}
                    accentColor={item.accentColor}
                    badge={formatMoney(item.amount, currency)}
                    compact
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {item.name}
                      </h2>
                      <p className="text-xs text-slate-600">
                        Delivery: <span className="font-semibold uppercase">{item.deliveryType}</span>{" "}
                        to <span className="font-semibold text-slate-800">{item.recipientEmail}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {item.greetingMessage && (
                    <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs italic text-slate-700">
                      Greeting ({item.greetingTheme}): “{item.greetingMessage}”
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-l-xl text-slate-700 hover:bg-slate-200"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-[2.5rem] text-center text-sm font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-r-xl text-slate-700 hover:bg-slate-200"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="font-display text-lg font-extrabold text-slate-900">
                      {formatMoney(item.amount * item.quantity, currency)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4 h-fit space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Gift Cards Subtotal</span>
                <span className="font-semibold text-slate-900">{formatMoney(subtotalUsd, currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Personalized Greeting Cards</span>
                <span className="font-semibold text-emerald-700">Free</span>
              </div>
              {voucherBalanceUsd > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Voucher Credit Applied</span>
                  <span className="font-bold">-{formatMoney(voucherAppliedUsd, currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                <span>Remaining Total</span>
                <span>{formatMoney(remainingPayableUsd, currency)}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <Ticket className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  <span>Applied Vouchers</span>
                </span>
                <Link href="/redeem" className="text-xs font-bold text-indigo-700 underline">
                  + Add Voucher
                </Link>
              </div>
              {vouchers.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Have a Global or Super Gift Card? Apply it on the Redeem page.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {vouchers.map((v) => (
                    <li
                      key={v.code}
                      className="flex items-center justify-between text-xs font-medium text-slate-800"
                    >
                      <span className="font-mono">{v.code}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-700">
                          {formatMoney(v.remainingBalance, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeVoucher(v.code)}
                          aria-label={`Remove voucher ${v.code}`}
                          className="text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Link
              href="/checkout"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
