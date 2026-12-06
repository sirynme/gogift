"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Info,
  PlusCircle,
  Ticket,
  Trash2,
  Wallet,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/currency";
import { GiftCardTile, type GiftCardDTO } from "@/components/shop/GiftCardTile";
import type { CurrencyCode } from "@/lib/constants";

export function RedeemClient({ brandCards }: { brandCards: GiftCardDTO[] }) {
  const {
    currency,
    vouchers,
    addVoucher,
    removeVoucher,
    voucherBalanceUsd,
    subtotalUsd,
    remainingPayableUsd,
    totalItems,
  } = useCart();

  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const normalizedUpper = code.trim().toUpperCase();
  const isPinOptional =
    normalizedUpper.startsWith("SGK-") || normalizedUpper.startsWith("POR-");

  const handleValidateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmedCode = code.trim().toUpperCase();
    if (trimmedCode.length < 4) {
      setErrorMsg("Please enter a valid voucher code.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: trimmedCode,
          pin: isPinOptional ? "" : pin.trim(),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        voucher?: {
          code: string;
          type: "global" | "super";
          remainingBalance: number;
          currency: CurrencyCode;
          pinOptional: boolean;
        };
      };

      if (!res.ok || !data.voucher) {
        setErrorMsg(data.error || "Unable to validate voucher code.");
        return;
      }

      addVoucher({
        code: data.voucher.code,
        pin: isPinOptional ? "" : pin.trim(),
        type: data.voucher.type,
        remainingBalance: data.voucher.remainingBalance,
        currency: data.voucher.currency,
        pinOptional: data.voucher.pinOptional,
      });

      setSuccessMsg(
        `Added ${data.voucher.code} (${formatMoney(data.voucher.remainingBalance, currency)}) to your redemption balance.`
      );
      setCode("");
      setPin("");
    } catch {
      setErrorMsg("Network error while validating voucher.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-28">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header & 3-Step Summary */}
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
            GoGift.cash Redemption Portal
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Redeem Your Gift Card
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Convert your Global Gift Card or Super Gift Card voucher into any brand gift card.
            Combine multiple vouchers into one unified balance.
          </p>
        </div>

        {/* 3-Step Indicator */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { step: "1", title: "Enter Code & PIN", desc: "Leave PIN blank for SGK- or POR-" },
            { step: "2", title: "Stack Your Balance", desc: "Combine multiple cards together" },
            { step: "3", title: "Exchange for Brands", desc: "Pick cards & pay any overage" },
          ].map((item) => (
            <div
              key={item.step}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 font-display text-sm font-extrabold text-white">
                {item.step}
              </span>
              <div>
                <p className="font-display text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Redemption Form + Active Stacked Vouchers */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleValidateVoucher}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <Ticket className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Add a Voucher to Your Balance
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="voucher-code-input"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Gift Card / Voucher Code
                </label>
                <input
                  id="voucher-code-input"
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. GGC-100-TEST or SGK-50-TEST"
                  className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm uppercase text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="voucher-pin-input"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  PIN Code {isPinOptional ? "(Not Required)" : "(4-Digit PIN)"}
                </label>
                <input
                  id="voucher-pin-input"
                  type="text"
                  disabled={isPinOptional}
                  value={isPinOptional ? "" : pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder={isPinOptional ? "Leave empty for SGK-/POR-" : "e.g. 1234"}
                  className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 font-mono text-sm text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {isPinOptional && (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-semibold text-indigo-800">
                <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Codes starting with <strong>SGK-</strong> or <strong>POR-</strong> do not require
                  a PIN code.
                </span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 disabled:opacity-60"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? "Checking..." : "Add to Balance"}</span>
              </button>

              <div className="text-xs text-slate-500">
                QA test codes:{" "}
                <button
                  type="button"
                  onClick={() => {
                    setCode("GGC-100-TEST");
                    setPin("1234");
                  }}
                  className="font-mono font-bold text-indigo-700 underline"
                >
                  GGC-100-TEST
                </button>{" "}
                (PIN 1234) •{" "}
                <button
                  type="button"
                  onClick={() => {
                    setCode("SGK-50-TEST");
                    setPin("");
                  }}
                  className="font-mono font-bold text-rose-700 underline"
                >
                  SGK-50-TEST
                </button>{" "}
                (no PIN)
              </div>
            </div>
          </form>

          {/* Stacked Vouchers Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Stacked Voucher Balance
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {vouchers.length} Active
                </span>
              </div>

              <p className="mt-3 font-display text-3xl font-extrabold text-slate-900">
                {formatMoney(voucherBalanceUsd, currency)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Available to exchange for any brand gift card below.
              </p>

              {vouchers.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-600">
                  No vouchers added yet. Enter a voucher code on the left to load your balance.
                </div>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {vouchers.map((v) => (
                    <li
                      key={v.code}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-mono text-sm font-bold text-slate-900">{v.code}</p>
                        <p className="text-xs text-slate-600">
                          {v.type === "global" ? "Global Gift Card" : "Super Gift Card"} •{" "}
                          <span className="font-semibold text-emerald-700">
                            {formatMoney(v.remainingBalance, currency)}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVoucher(v.code)}
                        aria-label={`Remove voucher ${v.code}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-600">
              <span>Items in Bag: {totalItems}</span>
              <Link
                href="/checkout"
                className="inline-flex min-h-[40px] items-center gap-1 font-bold text-indigo-700 hover:text-indigo-800"
              >
                <span>Go to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Step 3: Exchange Balance for Brand Gift Cards */}
        <section className="mt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Exchange Balance for Top Brands
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select any brand below, customize your greeting card, and apply your stacked
                voucher balance automatically at checkout.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-800"
            >
              <span>View all 24+ brands</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {brandCards.map((card) => (
              <GiftCardTile key={card.id} card={card} />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Bottom Redemption Balance Bar */}
      {(voucherBalanceUsd > 0 || totalItems > 0) && (
        <div
          aria-label="Redemption balance bar"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 shadow-2xl backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500">Voucher Balance: </span>
                <strong className="text-emerald-700">
                  {formatMoney(voucherBalanceUsd, currency)}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Bag Total: </span>
                <strong className="text-slate-900">{formatMoney(subtotalUsd, currency)}</strong>
              </div>
              {totalItems > 0 && (
                <div>
                  <span className="text-slate-500">Remaining Due: </span>
                  <strong className="text-rose-700">
                    {formatMoney(remainingPayableUsd, currency)}
                  </strong>
                </div>
              )}
            </div>

            <Link
              href={totalItems > 0 ? "/checkout" : "/shop"}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-xs font-bold text-white hover:bg-rose-700 sm:text-sm"
            >
              <span>{totalItems > 0 ? "Proceed to Checkout" : "Choose a Gift Card"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
