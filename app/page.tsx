import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Gift,
  Globe2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Zap,
} from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { GiftCardModel, GIFT_CARD_CATEGORIES } from "@/models/GiftCard";
import { GiftCardTile, type GiftCardDTO } from "@/components/shop/GiftCardTile";
import { GiftCardArtwork } from "@/components/ui/GiftCardArtwork";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "GoGift.cash | Global Digital Gift Cards & Instant Redemption",
  },
  description:
    "Send The Global Gift Card, Super Gift Card, and 24+ top brands instantly with free personalized greeting cards at GoGift.cash.",
};

async function getHomepageCards(): Promise<GiftCardDTO[]> {
  try {
    await connectDB();
    const cards = await GiftCardModel.find({ active: true, popular: true })
      .sort({ featured: -1, name: 1 })
      .limit(8)
      .lean();

    return cards.map((card) => ({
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
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const popularCards = await getHomepageCards();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "GoGift.cash",
    url: "https://gogift.cash",
    email: "support@gogift.cash",
    description:
      "Global digital gift card marketplace and instant voucher redemption platform.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/90 via-white to-slate-50 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                <span>Trusted across 150+ global retail &amp; gaming brands</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.1]">
                One gift card for{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-rose-600 bg-clip-text text-transparent">
                  every brand
                </span>{" "}
                they love.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Send <strong>The Global Gift Card</strong> or <strong>Super Gift Card</strong> in
                seconds with a free custom greeting card, or redeem your voucher balance into Apple,
                Amazon, Steam, Nike, Airbnb, and more.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/shop"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700 sm:text-base"
                >
                  <span>Shop Gift Cards</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/redeem"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-600/20 transition hover:bg-rose-700 sm:text-base"
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  <span>Redeem a Gift Card</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2 text-xs text-slate-700 sm:max-w-md">
                <div className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                  <span className="font-semibold">Instant delivery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Gift className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span className="font-semibold">Free greeting card</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span className="font-semibold">Multi-currency</span>
                </div>
              </div>
            </div>

            {/* Dual Featured Gift Card Showcase */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <Link
                href="/gift-cards/the-global-gift-card"
                className="group rounded-3xl border border-slate-200 bg-white p-4 shadow-lg transition hover:-translate-y-1 hover:border-indigo-300"
              >
                <GiftCardArtwork
                  name="The Global Gift Card"
                  logoText="GLOBAL"
                  accentColor="#4F46E5"
                  badge="150+ Brands"
                />
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900">
                      The Global Gift Card
                    </p>
                    <p className="text-xs text-slate-600">Worldwide multi-brand credit</p>
                  </div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>

              <Link
                href="/gift-cards/super-gift-card"
                className="group rounded-3xl border border-slate-200 bg-white p-4 shadow-lg transition hover:-translate-y-1 hover:border-rose-300 sm:translate-y-3"
              >
                <GiftCardArtwork
                  name="Super Gift Card"
                  logoText="SUPER"
                  accentColor="#E11D48"
                  badge="Recipient Choice"
                />
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900">
                      Super Gift Card
                    </p>
                    <p className="text-xs text-slate-600">Swap into any favorite store</p>
                  </div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700 group-hover:bg-rose-600 group-hover:text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills Strip */}
      <section aria-label="Browse by category" className="border-y border-slate-200 bg-white py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 sm:text-sm"
            >
              All Categories
            </Link>
            {GIFT_CARD_CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/shop?category=${encodeURIComponent(category)}`}
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:text-sm"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Gift Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Trending Now
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Popular Gift Cards
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-800"
          >
            <span>Explore all 24+ brands</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popularCards.map((card) => (
            <GiftCardTile key={card.id} card={card} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-14 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
              Simple 3-Step Experience
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              How GoGift.cash Works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Buy or Receive a Gift Card",
                desc: "Choose from 24+ top global brands or send The Global Gift Card & Super Gift Card in USD, EUR, GBP, or PKR.",
                icon: CreditCard,
                color: "bg-indigo-100 text-indigo-700",
              },
              {
                step: "02",
                title: "Redeem or Personalize",
                desc: "Add a free themed greeting card before sending, or enter your voucher code & PIN on /redeem to stack balances.",
                icon: Ticket,
                color: "bg-rose-100 text-rose-700",
              },
              {
                step: "03",
                title: "Enjoy Instantly Worldwide",
                desc: "Receive your verified digital codes immediately by email, SMS, or right inside your GoGift.cash dashboard.",
                icon: CheckCircle2,
                color: "bg-emerald-100 text-emerald-700",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-6"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.color}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="font-display text-2xl font-extrabold text-slate-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Business Gifting CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-7 text-white shadow-xl sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>GoGift.cash for Business</span>
              </div>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Reward employees &amp; delight customers at global scale
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Send bulk Super Gift Cards via CSV or API, customize digital card covers with your
                logo, and simplify corporate invoicing with dedicated account support at{" "}
                <span className="font-semibold text-white">business@gogift.cash</span>.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
              <Link
                href="/business"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                <span>Explore Corporate Gifting</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Delivery Highlights */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Zap,
              title: "Instant Digital Delivery",
              desc: "Email and SMS delivery within seconds of checkout.",
            },
            {
              icon: ShieldCheck,
              title: "Bank-Grade Security",
              desc: "PIN-protected vouchers and encrypted session tokens.",
            },
            {
              icon: Gift,
              title: "Free Greeting Cards",
              desc: "Personalize every gift with custom themes and messages.",
            },
            {
              icon: Globe2,
              title: "4 Currencies Supported",
              desc: "Switch seamlessly between USD, EUR, GBP, and PKR.",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
