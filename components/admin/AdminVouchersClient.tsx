"use client";

import React, { useState } from "react";
import { PlusCircle, Ticket } from "lucide-react";
import { formatRawMoney } from "@/lib/currency";

export interface AdminVoucherRow {
  id: string;
  code: string;
  pin: string | null;
  type: "global" | "super";
  initialAmount: number;
  remainingBalance: number;
  currency: string;
  status: string;
  expiresAt: string;
}

export function AdminVouchersClient({
  initialVouchers,
}: {
  initialVouchers: AdminVoucherRow[];
}) {
  const [vouchers, setVouchers] = useState<AdminVoucherRow[]>(initialVouchers);
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [type, setType] = useState<"global" | "super">("global");
  const [amount, setAmount] = useState("100");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isPinOptional =
    code.trim().toUpperCase().startsWith("SGK-") ||
    code.trim().toUpperCase().startsWith("POR-");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          pin: isPinOptional ? null : pin.trim() || null,
          type,
          initialAmount: Number(amount),
          currency: "USD",
        }),
      });
      const data = (await res.json()) as { error?: string; voucher?: AdminVoucherRow };
      if (!res.ok || !data.voucher) {
        setErrorMsg(data.error || "Unable to create voucher.");
        return;
      }

      setVouchers((prev) => [data.voucher!, ...prev]);
      setSuccessMsg(`Created voucher ${data.voucher.code} ($${data.voucher.initialAmount}).`);
      setCode("");
      setPin("");
    } catch {
      setErrorMsg("Network error creating voucher.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Voucher Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Issue new Global or Super Gift Card voucher codes and inspect remaining balances.
        </p>
      </div>

      {/* Create Voucher Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <Ticket className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900">Issue New Voucher</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="v-code" className="block text-xs font-bold text-slate-700">
              Voucher Code
            </label>
            <input
              id="v-code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="GGC-2026-8899 or SGK-2026"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm uppercase text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="v-pin" className="block text-xs font-bold text-slate-700">
              PIN {isPinOptional ? "(Optional for SGK/POR)" : "(Required)"}
            </label>
            <input
              id="v-pin"
              type="text"
              disabled={isPinOptional}
              required={!isPinOptional}
              value={isPinOptional ? "" : pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={isPinOptional ? "No PIN needed" : "4321"}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm text-slate-900 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label htmlFor="v-type" className="block text-xs font-bold text-slate-700">
              Voucher Type
            </label>
            <select
              id="v-type"
              value={type}
              onChange={(e) => setType(e.target.value as "global" | "super")}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
            >
              <option value="global">Global Gift Card</option>
              <option value="super">Super Gift Card</option>
            </select>
          </div>

          <div>
            <label htmlFor="v-amount" className="block text-xs font-bold text-slate-700">
              Amount (USD)
            </label>
            <input
              id="v-amount"
              type="number"
              min={5}
              max={10000}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900"
            />
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div role="status" className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
            {successMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Creating..." : "Create Voucher"}</span>
        </button>
      </form>

      {/* Vouchers Table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">PIN</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Initial</th>
                <th className="px-4 py-3">Remaining</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Expires</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vouchers.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">{v.code}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {v.pin || "None (SGK/POR)"}
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-700">{v.type}</td>
                  <td className="px-4 py-3">{formatRawMoney(v.initialAmount, "USD")}</td>
                  <td className="px-4 py-3 font-bold text-emerald-700">
                    {formatRawMoney(v.remainingBalance, "USD")}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-800">
                      {v.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {new Date(v.expiresAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
