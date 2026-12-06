"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Gift,
  Mail,
  MessageSquare,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { GiftCardArtwork } from "@/components/ui/GiftCardArtwork";
import type { GiftCardDTO } from "@/components/shop/GiftCardTile";
import { GREETING_THEMES, type DeliveryType } from "@/lib/constants";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/currency";

export function GiftCardDetailClient({ card }: { card: GiftCardDTO }) {
  const router = useRouter();
  const { currency, addToCart, setCartOpen } = useCart();

  const defaultAmount = card.denominations[1] ?? card.denominations[0] ?? card.minAmount;
  const [selectedAmount, setSelectedAmount] = useState<number>(defaultAmount);
  const [customAmountInput, setCustomAmountInput] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(
    card.deliveryTypes[0] ?? "email"
  );
  const [recipientEmail, setRecipientEmail] = useState<string>("");
  const [greetingTheme, setGreetingTheme] = useState<string>(GREETING_THEMES[0].id);
  const [greetingMessage, setGreetingMessage] = useState<string>("");
  const [formError, setFormError] = useState<string>("");

  const activeTheme =
    GREETING_THEMES.find((t) => t.id === greetingTheme) ?? GREETING_THEMES[0];

  const handlePresetClick = (amt: number) => {
    setSelectedAmount(amt);
    setCustomAmountInput("");
    setFormError("");
  };

  const handleCustomAmountChange = (val: string) => {
    setCustomAmountInput(val);
    const num = Number(val);
    if (Number.isFinite(num) && num >= card.minAmount && num <= card.maxAmount) {
      setSelectedAmount(num);
      setFormError("");
    }
  };

  const validateAndBuildItem = () => {
    if (
      !Number.isFinite(selectedAmount) ||
      selectedAmount < card.minAmount ||
      selectedAmount > card.maxAmount
    ) {
      setFormError(
        `Please choose an amount between $${card.minAmount} and $${card.maxAmount}.`
      );
      return null;
    }

    const email = recipientEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Please enter a valid recipient email address for digital delivery.");
      return null;
    }

    setFormError("");
    return {
      giftCardId: card.id,
      slug: card.slug,
      name: card.name,
      brand: card.brand,
      accentColor: card.accentColor,
      logoText: card.logoText,
      amount: selectedAmount,
      quantity,
      deliveryType,
      recipientEmail: email.toLowerCase(),
      greetingMessage: greetingMessage.trim(),
      greetingTheme,
    };
  };

  const handleAddToBag = (e: React.FormEvent) => {
    e.preventDefault();
    const item = validateAndBuildItem();
    if (!item) return;
    addToCart(item);
  };

  const handleBuyNow = () => {
    const item = validateAndBuildItem();
    if (!item) return;
    addToCart(item);
    setCartOpen(false);
    router.push("/checkout");
  };

  const deliveryMeta: Record<DeliveryType, { label: string; desc: string; icon: typeof Zap }> = {
    email: { label: "Instant Email", desc: "Delivered in seconds", icon: Mail },
    sms: { label: "Instant SMS", desc: "Link + greeting via text", icon: MessageSquare },
    physical: { label: "Physical Card", desc: "Premium gift sleeve", icon: Package },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6">
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Gift Card Catalog</span>
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Card Artwork + Live Greeting Preview + Instructions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <GiftCardArtwork
              name={card.name}
              logoText={card.logoText}
              accentColor={card.accentColor}
              badge={formatMoney(selectedAmount, currency)}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Verified GoGift.cash Card
              </span>
              <span>
                Range: {formatMoney(card.minAmount, currency)} – {formatMoney(card.maxAmount, currency)}
              </span>
            </div>
          </div>

          {/* Live Free Greeting Card Preview */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4 text-rose-600" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Free Greeting Card Preview
                </h2>
              </div>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                Included Free
              </span>
            </div>

            <div
              className={`mt-4 rounded-2xl bg-gradient-to-br ${activeTheme.bg} p-5 text-white shadow-inner`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-white/90">
                <span>
                  {activeTheme.emoji} {activeTheme.label}
                </span>
                <span>{formatMoney(selectedAmount * quantity, currency)}</span>
              </div>
              <p className="mt-3 min-h-[3.5rem] text-sm leading-relaxed text-white">
                {greetingMessage.trim()
                  ? `“${greetingMessage.trim()}”`
                  : `“Wishing you something special — enjoy your ${card.name} from GoGift.cash!”`}
              </p>
              <p className="mt-3 text-xs text-white/80">
                For: {recipientEmail.trim() || "recipient@example.com"}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-bold text-slate-900">
              How to Redeem {card.brand}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {card.redemptionInstructions}
            </p>
          </div>
        </div>

        {/* Right Column: Configuration & Customizer Form */}
        <form
          onSubmit={handleAddToBag}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 space-y-6"
        >
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {card.category}
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {card.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {card.description}
            </p>
          </div>

          {/* 1. Amount Selector */}
          <div>
            <label className="block text-sm font-bold text-slate-900">
              1. Choose Gift Card Value (USD Base)
            </label>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {card.denominations.map((amt) => {
                const active = selectedAmount === amt && !customAmountInput;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handlePresetClick(amt)}
                    className={`min-h-[44px] rounded-xl border px-3 text-sm font-bold transition ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300"
                    }`}
                  >
                    {formatMoney(amt, currency)}
                  </button>
                );
              })}
            </div>
            <div className="mt-3">
              <label htmlFor="custom-amount-input" className="block text-xs font-semibold text-slate-600">
                Or enter custom amount (${card.minAmount} – ${card.maxAmount} USD)
              </label>
              <input
                id="custom-amount-input"
                type="number"
                min={card.minAmount}
                max={card.maxAmount}
                step="1"
                value={customAmountInput}
                onChange={(e) => handleCustomAmountChange(e.target.value)}
                placeholder={`Custom ($${card.minAmount} - $${card.maxAmount})`}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none sm:max-w-xs"
              />
            </div>
          </div>

          {/* 2. Delivery Method */}
          <div>
            <label className="block text-sm font-bold text-slate-900">
              2. Select Delivery Method
            </label>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {card.deliveryTypes.map((type) => {
                const meta = deliveryMeta[type];
                const Icon = meta.icon;
                const active = deliveryType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDeliveryType(type)}
                    className={`flex min-h-[56px] items-center gap-3 rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-indigo-600 bg-indigo-50 text-indigo-950"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${active ? "text-indigo-600" : "text-slate-400"}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold">{meta.label}</p>
                      <p className="truncate text-[11px] text-slate-600">{meta.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Free Greeting Card Customizer */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span className="font-display text-sm font-bold text-slate-900">
                3. Personalize Free Greeting Card
              </span>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700">Occasion Theme</span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GREETING_THEMES.map((theme) => {
                  const active = greetingTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setGreetingTheme(theme.id)}
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition ${
                        active
                          ? "border-rose-600 bg-rose-50 text-rose-900"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{theme.emoji}</span>
                      <span>{theme.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="recipient-email-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Recipient Email <span className="text-rose-600">*</span>
              </label>
              <input
                id="recipient-email-input"
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="greeting-message-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Personal Message (optional, max 300 characters)
              </label>
              <textarea
                id="greeting-message-input"
                rows={3}
                maxLength={300}
                value={greetingMessage}
                onChange={(e) => setGreetingMessage(e.target.value)}
                placeholder="Happy birthday! Pick whatever you love on GoGift.cash."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Quantity & Total Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-800">Quantity</span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-l-xl text-slate-700 hover:bg-slate-200"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-bold text-slate-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-r-xl text-slate-700 hover:bg-slate-200"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-slate-500">Total Price</p>
              <p className="font-display text-2xl font-extrabold text-slate-900">
                {formatMoney(selectedAmount * quantity, currency)}
              </p>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Add to Gift Bag</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700"
            >
              Buy Now &amp; Checkout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
