import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { GiftCardModel } from "@/models/GiftCard";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const normalizedSlug = slug.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(normalizedSlug)) {
      return NextResponse.json({ error: "Invalid gift card slug" }, { status: 400 });
    }

    await connectDB();
    const card = await GiftCardModel.findOne({ slug: normalizedSlug, active: true }).lean();
    if (!card) {
      return NextResponse.json({ error: "Gift card not found" }, { status: 404 });
    }

    return NextResponse.json({
      giftCard: {
        id: card._id.toString(),
        slug: card.slug,
        name: card.name,
        brand: card.brand,
        category: card.category,
        description: card.description,
        redemptionInstructions: card.redemptionInstructions,
        denominations: card.denominations,
        minAmount: card.minAmount,
        maxAmount: card.maxAmount,
        currency: card.currency,
        deliveryTypes: card.deliveryTypes,
        featured: card.featured,
        popular: card.popular,
        accentColor: card.accentColor,
        logoText: card.logoText,
      },
    });
  } catch (error) {
    console.error("Get gift card error:", error);
    return NextResponse.json({ error: "Failed to fetch gift card" }, { status: 500 });
  }
}
