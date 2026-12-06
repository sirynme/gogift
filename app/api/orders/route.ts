import crypto from "node:crypto";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromRequest } from "@/lib/auth";
import { createOrderSchema } from "@/lib/validators";
import { GiftCardModel } from "@/models/GiftCard";
import { VoucherModel } from "@/models/Voucher";
import { OrderModel, type IOrderItem } from "@/models/Order";
import { isPinOptionalPrefix } from "@/app/api/vouchers/validate/route";

function generateIssuedCode(brand: string): string {
  const prefix = brand.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4).padEnd(4, "G");
  const seg = () => crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${seg()}-${seg()}-${seg()}`;
}

function generateOrderNumber(): string {
  const stamp = Date.now().toString().slice(-6);
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `GGC-ORD-${stamp}-${rand}`;
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    await connectDB();
    const session = await getSessionFromRequest(request);

    // 1. Validate & price every cart item from authoritative DB GiftCard documents
    const itemIds = parsed.data.items.map((item) => item.giftCardId);
    for (const id of itemIds) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json({ error: "Invalid gift card identifier" }, { status: 400 });
      }
    }

    const cards = await GiftCardModel.find({
      _id: { $in: itemIds },
      active: true,
    }).lean();
    const cardMap = new Map(cards.map((c) => [c._id.toString(), c]));

    const orderItems: IOrderItem[] = [];
    let totalAmount = 0;

    for (const reqItem of parsed.data.items) {
      const card = cardMap.get(reqItem.giftCardId);
      if (!card) {
        return NextResponse.json(
          { error: "One or more gift cards are unavailable" },
          { status: 404 }
        );
      }

      if (reqItem.amount < card.minAmount || reqItem.amount > card.maxAmount) {
        return NextResponse.json(
          {
            error: `Amount for ${card.name} must be between ${card.minAmount} and ${card.maxAmount}`,
          },
          { status: 400 }
        );
      }

      if (!card.deliveryTypes.includes(reqItem.deliveryType)) {
        return NextResponse.json(
          { error: `${reqItem.deliveryType} delivery is not supported for ${card.name}` },
          { status: 400 }
        );
      }

      totalAmount += Math.round(reqItem.amount * reqItem.quantity * 100) / 100;

      orderItems.push({
        giftCardId: card._id,
        slug: card.slug,
        name: card.name,
        brand: card.brand,
        amount: reqItem.amount,
        quantity: reqItem.quantity,
        deliveryType: reqItem.deliveryType,
        recipientEmail: reqItem.recipientEmail,
        greetingMessage: reqItem.greetingMessage,
        greetingTheme: reqItem.greetingTheme,
        issuedCode: generateIssuedCode(card.brand),
      });
    }

    totalAmount = Math.round(totalAmount * 100) / 100;

    // 2. Deduplicate and atomically apply vouchers
    const uniqueVouchers = Array.from(
      new Map(parsed.data.vouchers.map((v) => [v.code.toUpperCase(), v])).values()
    );

    const appliedDeductions: { code: string; amount: number; previousStatus: string }[] = [];
    let remainingToPay = totalAmount;
    let voucherDiscount = 0;

    try {
      for (const vInput of uniqueVouchers) {
        if (remainingToPay <= 0) break;

        const voucher = await VoucherModel.findOne({ code: vInput.code }).lean();
        if (!voucher) {
          throw new Error(`Voucher ${vInput.code} not found`);
        }
        if (voucher.status === "expired" || new Date(voucher.expiresAt).getTime() <= Date.now()) {
          throw new Error(`Voucher ${vInput.code} has expired`);
        }
        if (voucher.status === "redeemed" || voucher.remainingBalance <= 0) {
          throw new Error(`Voucher ${vInput.code} has no remaining balance`);
        }

        const pinOptional = isPinOptionalPrefix(voucher.code);
        if (!pinOptional && voucher.pin && vInput.pin !== voucher.pin) {
          throw new Error(`Invalid PIN for voucher ${vInput.code}`);
        }

        const deduct = Math.min(voucher.remainingBalance, remainingToPay);
        const nextBalance = Math.round((voucher.remainingBalance - deduct) * 100) / 100;
        const nextStatus = nextBalance <= 0 ? "redeemed" : "partially_redeemed";

        const updated = await VoucherModel.findOneAndUpdate(
          {
            _id: voucher._id,
            remainingBalance: { $gte: deduct },
          },
          {
            $set: {
              remainingBalance: nextBalance,
              status: nextStatus,
              ...(session ? { redeemedBy: new mongoose.Types.ObjectId(session.id) } : {}),
            },
          },
          { returnDocument: "after" }
        );

        if (!updated) {
          throw new Error(`Voucher ${vInput.code} balance changed during checkout`);
        }

        appliedDeductions.push({
          code: voucher.code,
          amount: deduct,
          previousStatus: voucher.status,
        });

        remainingToPay = Math.round((remainingToPay - deduct) * 100) / 100;
        voucherDiscount = Math.round((voucherDiscount + deduct) * 100) / 100;
      }
    } catch (voucherError) {
      // Roll back any voucher deductions made in this request
      for (const rollback of appliedDeductions) {
        await VoucherModel.findOneAndUpdate(
          { code: rollback.code },
          {
            $inc: { remainingBalance: rollback.amount },
            $set: { status: rollback.previousStatus },
          }
        );
      }
      const message =
        voucherError instanceof Error ? voucherError.message : "Voucher application failed";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const order = await OrderModel.create({
      orderNumber: generateOrderNumber(),
      userId: session ? new mongoose.Types.ObjectId(session.id) : null,
      customerEmail: parsed.data.customerEmail,
      items: orderItems,
      voucherCodesApplied: appliedDeductions.map((d) => d.code),
      voucherDiscount,
      totalAmount,
      amountPaid: remainingToPay,
      currency: parsed.data.currency,
      status: "completed",
    });

    return NextResponse.json(
      {
        order: {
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
          createdAt: order.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}
