import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { VoucherModel } from "@/models/Voucher";

export async function GET(request: Request) {
  const guard = await requireUser(request);
  if (guard.errorResponse) return guard.errorResponse;

  await connectDB();

  const [orders, redeemedVouchers] = await Promise.all([
    OrderModel.find({
      $or: [{ userId: guard.user.id }, { customerEmail: guard.user.email }],
    })
      .sort({ createdAt: -1 })
      .lean(),
    VoucherModel.find({ redeemedBy: guard.user.id })
      .sort({ updatedAt: -1 })
      .select("-pin")
      .lean(),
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
    redeemedVouchers: redeemedVouchers.map((v) => ({
      id: v._id.toString(),
      code: v.code,
      type: v.type,
      initialAmount: v.initialAmount,
      remainingBalance: v.remainingBalance,
      currency: v.currency,
      status: v.status,
      expiresAt: new Date(v.expiresAt).toISOString(),
    })),
  });
}
