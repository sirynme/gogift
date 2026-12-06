import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { GiftCardModel } from "@/models/GiftCard";
import { GiftCardDetailClient } from "@/components/shop/GiftCardDetailClient";
import type { GiftCardDTO } from "@/components/shop/GiftCardTile";

export const dynamic = "force-dynamic";

async function loadGiftCard(slug: string): Promise<GiftCardDTO | null> {
  const normalized = slug.trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(normalized)) return null;
  await connectDB();
  const card = await GiftCardModel.findOne({ slug: normalized, active: true }).lean();
  if (!card) return null;

  return {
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
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const card = await loadGiftCard(slug);
  if (!card) {
    return { title: "Gift Card Not Found" };
  }
  return {
    title: card.name,
    description: card.description,
    openGraph: {
      title: `${card.name} | GoGift.cash`,
      description: card.description,
      url: `https://gogift.cash/gift-cards/${card.slug}`,
    },
  };
}

export default async function GiftCardDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const card = await loadGiftCard(slug);
  if (!card) {
    notFound();
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: card.name,
    brand: { "@type": "Brand", name: card.brand },
    description: card.description,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: card.currency,
      lowPrice: card.minAmount,
      highPrice: card.maxAmount,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <GiftCardDetailClient card={card} />
    </>
  );
}
