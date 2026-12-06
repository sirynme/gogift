import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { GiftCardModel } from "@/models/GiftCard";
import { RedeemClient } from "@/components/shop/RedeemClient";
import type { GiftCardDTO } from "@/components/shop/GiftCardTile";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Redeem a Gift Card",
  description:
    "Enter your Global Gift Card or Super Gift Card code and PIN to stack balances and exchange for top brands on GoGift.cash.",
};

export default async function RedeemPage() {
  await connectDB();
  const cards = await GiftCardModel.find({
    active: true,
    category: { $ne: "Super & Global" },
  })
    .sort({ popular: -1, name: 1 })
    .limit(8)
    .lean();

  const brandCards: GiftCardDTO[] = cards.map((card) => ({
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

  return <RedeemClient brandCards={brandCards} />;
}
