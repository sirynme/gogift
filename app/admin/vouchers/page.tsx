import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { VoucherModel } from "@/models/Voucher";
import { AdminVouchersClient, type AdminVoucherRow } from "@/components/admin/AdminVouchersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vouchers",
};

export default async function AdminVouchersPage() {
  await connectDB();
  const vouchers = await VoucherModel.find().sort({ createdAt: -1 }).limit(100).lean();

  const initialVouchers: AdminVoucherRow[] = vouchers.map((v) => ({
    id: v._id.toString(),
    code: v.code,
    pin: v.pin,
    type: v.type,
    initialAmount: v.initialAmount,
    remainingBalance: v.remainingBalance,
    currency: v.currency,
    status: v.status,
    expiresAt: new Date(v.expiresAt).toISOString(),
  }));

  return <AdminVouchersClient initialVouchers={initialVouchers} />;
}
