"use client";

import React from "react";
import Link from "next/link";
import { Zap, MessageSquare, Package } from "lucide-react";
import { GiftCardArtwork } from "@/components/ui/GiftCardArtwork";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/currency";
import type { DeliveryType, GiftCardCategory } from "@/models/GiftCard";

export interface GiftCardDTO {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: GiftCardCategory;
  description: string;
  redemptionInstructions: string;
  denominations: number[];
  minAmount: number;
  maxAmount: number;
  currency: string;
  deliveryTypes: DeliveryType[];
  featured: boolean;
  popular: boolean;
  accentColor: string;
  logoText: string;
}

export function GiftCardTile({ card }: { card: GiftCardDTO }) {
  const { currency } = useCart();

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
      <Link href={`/gift-cards/${card.slug}`} className="block">
        <GiftCardArtwork
          name={card.name}
          logoText={card.logoText}
          accentColor={card.accentColor}
          badge={card.featured ? "Featured" : card.popular ? "Popular" : undefined}
          compact
        />
      </Link>

      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {card.category}
            </span>
            <div className="flex items-center gap-1 text-slate-400" aria-label="Delivery options">
              {card.deliveryTypes.includes("email") && (
                <Zap className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              )}
              {card.deliveryTypes.includes("sms") && (
                <MessageSquare className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
              )}
              {card.deliveryTypes.includes("physical") && (
                <Package className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              )}
            </div>
          </div>

          <h3 className="mt-2 font-display text-base font-bold text-slate-900 group-hover:text-indigo-700">
            <Link href={`/gift-cards/${card.slug}`} className="focus:outline-none">
              {card.name}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
            {card.description}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <p className="text-[11px] font-medium text-slate-500">Range</p>
            <p className="text-sm font-bold text-slate-900">
              {formatMoney(card.minAmount, currency)} – {formatMoney(card.maxAmount, currency)}
            </p>
          </div>
          <Link
            href={`/gift-cards/${card.slug}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-50 px-3.5 text-xs font-bold text-indigo-700 transition-colors hover:bg-indigo-600 hover:text-white"
          >
            Select
          </Link>
        </div>
      </div>
    </article>
  );
}
