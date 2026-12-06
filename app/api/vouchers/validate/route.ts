import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getClientMeta } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { voucherValidateSchema } from "@/lib/validators";
import { VoucherModel } from "@/models/Voucher";

export function isPinOptionalPrefix(code: string): boolean {
  const upper = code.toUpperCase();
  return upper.startsWith("SGK-") || upper.startsWith("POR-");
}

export async function POST(request: Request) {
  try {
    const { ipAddress } = getClientMeta(request);
    const rate = checkRateLimit(`voucher-validate:${ipAddress}`, 40, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many voucher attempts. Please wait a moment." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = voucherValidateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    await connectDB();

    const { code, pin } = parsed.data;
    const voucher = await VoucherModel.findOne({ code }).lean();
    if (!voucher) {
      return NextResponse.json({ error: "Voucher code not found" }, { status: 404 });
    }

    if (voucher.status === "expired" || new Date(voucher.expiresAt).getTime() <= Date.now()) {
      return NextResponse.json({ error: "This voucher has expired" }, { status: 400 });
    }

    if (voucher.status === "redeemed" || voucher.remainingBalance <= 0) {
      return NextResponse.json(
        { error: "This voucher has zero remaining balance" },
        { status: 400 }
      );
    }

    const pinOptional = isPinOptionalPrefix(voucher.code);
    if (!pinOptional && voucher.pin) {
      if (!pin || pin !== voucher.pin) {
        return NextResponse.json(
          { error: "Invalid PIN for this voucher code" },
          { status: 401 }
        );
      }
    }

    return NextResponse.json({
      voucher: {
        code: voucher.code,
        type: voucher.type,
        initialAmount: voucher.initialAmount,
        remainingBalance: voucher.remainingBalance,
        currency: voucher.currency,
        status: voucher.status,
        pinOptional,
        expiresAt: new Date(voucher.expiresAt).toISOString(),
      },
    });
  } catch (error) {
    console.error("Voucher validate error:", error);
    return NextResponse.json({ error: "Failed to validate voucher" }, { status: 500 });
  }
}
