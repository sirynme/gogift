import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { BusinessInquiryModel } from "@/models/BusinessInquiry";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  await connectDB();

  const [orders, inquiries] = await Promise.all([
    OrderModel.find().sort({ createdAt: -1 }).limit(100).lean(),
    BusinessInquiryModel.find().sort({ createdAt: -1 }).limit(100).lean(),
  ]);

  return NextResponse.json({
    orders: orders.map((order) => ({
      id: order._id.toString(),
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
      items: order.items,
      voucherCodesApplied: order.voucherCodesApplied,
      voucherDiscount: order.voucherDiscount,
      totalAmount: order.totalAmount,
      amountPaid: order.amountPaid,
      currency: order.currency,
      status: order.status,
      createdAt: new Date(order.createdAt).toISOString(),
    })),
    inquiries: inquiries.map((inq) => ({
      id: inq._id.toString(),
      fullName: inq.fullName,
      company: inq.company,
      email: inq.email,
      phone: inq.phone,
      estimatedVolume: inq.estimatedVolume,
      message: inq.message,
      status: inq.status,
      createdAt: new Date(inq.createdAt).toISOString(),
    })),
  });
}
