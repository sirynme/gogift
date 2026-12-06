import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { BusinessInquiryModel } from "@/models/BusinessInquiry";
import {
  AdminOrdersClient,
  type AdminInquiryRow,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Orders & B2B Inquiries",
};

export default async function AdminOrdersPage() {
  await connectDB();

  const [orders, inquiries] = await Promise.all([
    OrderModel.find().sort({ createdAt: -1 }).limit(100).lean(),
    BusinessInquiryModel.find().sort({ createdAt: -1 }).limit(100).lean(),
  ]);

  const orderRows: AdminOrderRow[] = orders.map((o) => ({
    id: o._id.toString(),
    orderNumber: o.orderNumber,
    customerEmail: o.customerEmail,
    itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
    voucherDiscount: o.voucherDiscount,
    totalAmount: o.totalAmount,
    amountPaid: o.amountPaid,
    status: o.status,
    createdAt: new Date(o.createdAt).toISOString(),
  }));

  const inquiryRows: AdminInquiryRow[] = inquiries.map((inq) => ({
    id: inq._id.toString(),
    fullName: inq.fullName,
    company: inq.company,
    email: inq.email,
    estimatedVolume: inq.estimatedVolume,
    message: inq.message,
    status: inq.status,
    createdAt: new Date(inq.createdAt).toISOString(),
  }));

  return <AdminOrdersClient orders={orderRows} inquiries={inquiryRows} />;
}
