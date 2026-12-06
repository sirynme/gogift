import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { adminCreateVoucherSchema } from "@/lib/validators";
import { VoucherModel } from "@/models/Voucher";
import { isPinOptionalPrefix } from "@/app/api/vouchers/validate/route";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  await connectDB();
  const vouchers = await VoucherModel.find().sort({ createdAt: -1 }).limit(100).lean();

  return NextResponse.json({
    vouchers: vouchers.map((v) => ({
      id: v._id.toString(),
      code: v.code,
      pin: v.pin,
      type: v.type,
      initialAmount: v.initialAmount,
      remainingBalance: v.remainingBalance,
      currency: v.currency,
      status: v.status,
      expiresAt: new Date(v.expiresAt).toISOString(),
      createdAt: new Date(v.createdAt).toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const body: unknown = await request.json().catch(() => null);
  const parsed = adminCreateVoucherSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { code, pin, type, initialAmount, currency, expiresAt } = parsed.data;
  const pinOptional = isPinOptionalPrefix(code);
  const normalizedPin = pin?.trim() || null;

  if (!pinOptional && !normalizedPin) {
    return NextResponse.json(
      { error: "A PIN is required unless the code begins with SGK- or POR-" },
      { status: 422 }
    );
  }

  await connectDB();

  const existing = await VoucherModel.findOne({ code }).lean();
  if (existing) {
    return NextResponse.json({ error: "A voucher with this code already exists" }, { status: 409 });
  }

  const expiry = expiresAt
    ? new Date(expiresAt)
    : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

  const created = await VoucherModel.create({
    code,
    pin: normalizedPin,
    type,
    initialAmount,
    remainingBalance: initialAmount,
    currency,
    status: "active",
    expiresAt: expiry,
  });

  return NextResponse.json(
    {
      voucher: {
        id: created._id.toString(),
        code: created.code,
        pin: created.pin,
        type: created.type,
        initialAmount: created.initialAmount,
        remainingBalance: created.remainingBalance,
        currency: created.currency,
        status: created.status,
        expiresAt: created.expiresAt.toISOString(),
        createdAt: created.createdAt.toISOString(),
      },
    },
    { status: 201 }
  );
}
