import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { escapeRegex } from "@/lib/validators";
import { GiftCardModel, GIFT_CARD_CATEGORIES, type GiftCardCategory } from "@/models/GiftCard";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import type { GiftCardDTO } from "@/components/shop/GiftCardTile";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Digital Gift Cards",
  description:
    "Browse 24+ top global gift cards across gaming, fashion, shopping, tech, dining, and travel on GoGift.cash.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const category = params.category?.trim() ?? "All";
  const sort = params.sort?.trim() ?? "popular";

  await connectDB();

  const filter: Record<string, unknown> = { active: true };
  if (q) {
    const safeRegex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: safeRegex }, { brand: safeRegex }, { category: safeRegex }];
  }
  if (
    category &&
    category !== "All" &&
    (GIFT_CARD_CATEGORIES as readonly string[]).includes(category)
  ) {
    filter.category = category as GiftCardCategory;
  }

  let sortStage: Record<string, 1 | -1> = { popular: -1, featured: -1, name: 1 };
  if (sort === "name-asc") sortStage = { name: 1 };
  else if (sort === "price-asc") sortStage = { minAmount: 1, name: 1 };
  else if (sort === "price-desc") sortStage = { maxAmount: -1, name: 1 };

  const cards = await GiftCardModel.find(filter).sort(sortStage).lean();

  const initialCards: GiftCardDTO[] = cards.map((card) => ({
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
  }));

  return (
    <ShopCatalogClient
      initialCards={initialCards}
      initialQuery={q}
      initialCategory={category}
      initialSort={sort}
    />
  );
}
