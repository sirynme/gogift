import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromCookies } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { VoucherModel } from "@/models/Voucher";
import {
  DashboardClient,
  type DashboardOrderDTO,
  type DashboardVoucherDTO,
} from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Dashboard",
  description: "View your GoGift.cash gift card orders, issued codes, and redeemed vouchers.",
};

export default async function DashboardPage() {
  const user = await getSessionFromCookies();
  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  await connectDB();

  const [orders, redeemedVouchers] = await Promise.all([
    OrderModel.find({
      $or: [{ userId: user.id }, { customerEmail: user.email }],
    })
      .sort({ createdAt: -1 })
      .lean(),
    VoucherModel.find({ redeemedBy: user.id })
      .sort({ updatedAt: -1 })
      .select("-pin")
      .lean(),
  ]);

  const orderDTOs: DashboardOrderDTO[] = orders.map((o) => ({
    id: o._id.toString(),
    orderNumber: o.orderNumber,
    customerEmail: o.customerEmail,
    voucherCodesApplied: o.voucherCodesApplied,
    voucherDiscount: o.voucherDiscount,
    totalAmount: o.totalAmount,
    amountPaid: o.amountPaid,
    currency: o.currency,
    status: o.status,
    createdAt: new Date(o.createdAt).toISOString(),
    items: o.items.map((i) => ({
      name: i.name,
      brand: i.brand,
      slug: i.slug,
      amount: i.amount,
      quantity: i.quantity,
      deliveryType: i.deliveryType,
      recipientEmail: i.recipientEmail,
      greetingMessage: i.greetingMessage,
      issuedCode: i.issuedCode,
    })),
  }));

  const voucherDTOs: DashboardVoucherDTO[] = redeemedVouchers.map((v) => ({
    id: v._id.toString(),
    code: v.code,
    type: v.type,
    initialAmount: v.initialAmount,
    remainingBalance: v.remainingBalance,
    currency: v.currency,
    status: v.status,
    expiresAt: new Date(v.expiresAt).toISOString(),
  }));

  return <DashboardClient user={user} orders={orderDTOs} redeemedVouchers={voucherDTOs} />;
}
