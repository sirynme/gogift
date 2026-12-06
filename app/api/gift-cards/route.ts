import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { escapeRegex } from "@/lib/validators";
import { GiftCardModel, GIFT_CARD_CATEGORIES, type DeliveryType, type GiftCardCategory } from "@/models/GiftCard";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const category = searchParams.get("category")?.trim() ?? "";
    const deliveryType = searchParams.get("deliveryType")?.trim() ?? "";
    const minPriceRaw = searchParams.get("minPrice");
    const maxPriceRaw = searchParams.get("maxPrice");
    const featured = searchParams.get("featured");
    const popular = searchParams.get("popular");
    const sort = searchParams.get("sort") ?? "popular";
    const limitRaw = Number(searchParams.get("limit") ?? "50");
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(1, Math.trunc(limitRaw)), 100) : 50;

    await connectDB();

    const filter: Record<string, unknown> = { active: true };

    if (q) {
      const safeRegex = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { name: safeRegex },
        { brand: safeRegex },
        { category: safeRegex },
        { description: safeRegex },
      ];
    }

    if (
      category &&
      category !== "All" &&
      (GIFT_CARD_CATEGORIES as readonly string[]).includes(category)
    ) {
      filter.category = category as GiftCardCategory;
    }

    if (deliveryType && ["email", "sms", "physical"].includes(deliveryType)) {
      filter.deliveryTypes = deliveryType as DeliveryType;
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (popular === "true") {
      filter.popular = true;
    }

    const minPrice = minPriceRaw ? Number(minPriceRaw) : null;
    if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) {
      filter.maxAmount = { $gte: minPrice };
    }

    const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;
    if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice > 0) {
      filter.minAmount = { $lte: maxPrice };
    }

    let sortStage: Record<string, 1 | -1> = { popular: -1, featured: -1, name: 1 };
    if (sort === "name-asc") sortStage = { name: 1 };
    else if (sort === "price-asc") sortStage = { minAmount: 1, name: 1 };
    else if (sort === "price-desc") sortStage = { maxAmount: -1, name: 1 };

    const cards = await GiftCardModel.find(filter)
      .sort(sortStage)
      .limit(limit)
      .lean();

    return NextResponse.json({
      giftCards: cards.map((card) => ({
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
      })),
    });
  } catch (error) {
    console.error("List gift cards error:", error);
    return NextResponse.json({ error: "Failed to load gift cards" }, { status: 500 });
  }
}
