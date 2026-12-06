"use client";

import React, { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { GiftCardTile, type GiftCardDTO } from "@/components/shop/GiftCardTile";
import { GIFT_CARD_CATEGORIES } from "@/lib/constants";

interface ShopCatalogClientProps {
  initialCards: GiftCardDTO[];
  initialQuery: string;
  initialCategory: string;
  initialSort: string;
}

export function ShopCatalogClient({
  initialCards,
  initialQuery,
  initialCategory,
  initialSort,
}: ShopCatalogClientProps) {
  const [cards, setCards] = useState<GiftCardDTO[]>(initialCards);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "All");
  const [deliveryType, setDeliveryType] = useState("all");
  const [priceBracket, setPriceBracket] = useState("all");
  const [sort, setSort] = useState(initialSort || "popular");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (category && category !== "All") params.set("category", category);
        if (deliveryType !== "all") params.set("deliveryType", deliveryType);
        if (priceBracket === "under-50") params.set("maxPrice", "50");
        else if (priceBracket === "50-200") {
          params.set("minPrice", "50");
          params.set("maxPrice", "200");
        } else if (priceBracket === "200-plus") {
          params.set("minPrice", "200");
        }
        if (sort) params.set("sort", sort);

        const res = await fetch(`/api/gift-cards?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { giftCards: GiftCardDTO[] };
          setCards(data.giftCards);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Failed to filter gift cards", err);
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, category, deliveryType, priceBracket, sort]);

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setDeliveryType("all");
    setPriceBracket("all");
    setSort("popular");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            GoGift.cash Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Shop Digital Gift Cards
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Filter 24+ global retail, gaming, dining, and travel gift cards. Every card includes a
            free personalized greeting card.
          </p>
        </div>
        <p className="text-sm font-semibold text-slate-600" aria-live="polite">
          {loading ? "Updating catalog..." : `${cards.length} gift card${cards.length === 1 ? "" : "s"} found`}
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory("All")}
          className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-xs font-bold transition sm:text-sm ${
            category === "All"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          All Categories
        </button>
        {GIFT_CARD_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
              category === cat
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <label htmlFor="shop-search-input" className="sr-only">
            Search gift cards
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="shop-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Apple, Steam, Nike..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="shop-delivery-filter" className="sr-only">
            Delivery method
          </label>
          <select
            id="shop-delivery-filter"
            value={deliveryType}
            onChange={(e) => setDeliveryType(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
          >
            <option value="all">All Delivery Types</option>
            <option value="email">Instant Email</option>
            <option value="sms">Instant SMS</option>
            <option value="physical">Physical Card</option>
          </select>
        </div>

        <div>
          <label htmlFor="shop-price-filter" className="sr-only">
            Price range
          </label>
          <select
            id="shop-price-filter"
            value={priceBracket}
            onChange={(e) => setPriceBracket(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800"
          >
            <option value="all">All Price Ranges</option>
            <option value="under-50">Available up to $50</option>
            <option value="50-200">$50 – $200</option>
            <option value="200-plus">$200+</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="shop-sort-select" className="sr-only">
            Sort gift cards
          </label>
          <div className="relative flex-1">
            <SlidersHorizontal
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              id="shop-sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-800"
            >
              <option value="popular">Sort: Popular</option>
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="price-asc">Sort: Lowest Min</option>
              <option value="price-desc">Sort: Highest Max</option>
            </select>
          </div>
          {(query || category !== "All" || deliveryType !== "all" || priceBracket !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              aria-label="Reset filters"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {cards.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            No matching gift cards found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <GiftCardTile key={card.id} card={card} />
          ))}
        </div>
      )}
    </div>
  );
}
