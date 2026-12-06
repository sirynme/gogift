import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { adminCreateGiftCardSchema, adminUpdateGiftCardSchema } from "@/lib/validators";
import { GiftCardModel } from "@/models/GiftCard";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  await connectDB();
  const cards = await GiftCardModel.find().sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    giftCards: cards.map((c) => ({
      id: c._id.toString(),
      slug: c.slug,
      name: c.name,
      brand: c.brand,
      category: c.category,
      denominations: c.denominations,
      minAmount: c.minAmount,
      maxAmount: c.maxAmount,
      featured: c.featured,
      popular: c.popular,
      active: c.active,
      accentColor: c.accentColor,
      logoText: c.logoText,
    })),
  });
}

export async function POST(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const body: unknown = await request.json().catch(() => null);
  const parsed = adminCreateGiftCardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  await connectDB();
  const existing = await GiftCardModel.findOne({ slug: parsed.data.slug }).lean();
  if (existing) {
    return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
  }

  const card = await GiftCardModel.create(parsed.data);
  return NextResponse.json({ giftCard: { id: card._id.toString(), slug: card.slug } }, { status: 201 });
}

export async function PATCH(request: Request) {
  const guard = await requireAdmin(request);
  if (guard.errorResponse) return guard.errorResponse;

  const body = (await request.json().catch(() => null)) as { id?: string; [k: string]: unknown } | null;
  if (!body?.id || !mongoose.Types.ObjectId.isValid(body.id)) {
    return NextResponse.json({ error: "Valid giftCard id is required" }, { status: 400 });
  }

  const { id, ...rest } = body;
  const parsed = adminUpdateGiftCardSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  await connectDB();
  const updated = await GiftCardModel.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { returnDocument: "after" }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: "Gift card not found" }, { status: 404 });
  }

  return NextResponse.json({ giftCard: { id: updated._id.toString(), active: updated.active } });
}
