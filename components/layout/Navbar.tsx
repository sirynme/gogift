"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  User as UserIcon,
  ShieldCheck,
  LogOut,
  Ticket,
  Globe,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useCart } from "@/lib/cart-context";
import { CURRENCY_LABELS, SUPPORTED_CURRENCIES, isSupportedCurrency } from "@/lib/currency";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currency,
    setCurrency,
    user,
    logout,
    totalItems,
    setCartOpen,
    voucherBalanceUsd,
  } = useCart();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setDrawerOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/shop", label: "Shop Gift Cards" },
    { href: "/redeem", label: "Redeem Gift Card" },
    { href: "/business", label: "Business" },
  ];

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Logo */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          <Link
            href="/"
            aria-label="GoGift.cash home"
            className="inline-flex min-h-[44px] min-w-0 items-center rounded-xl px-0.5 sm:px-1"
          >
            <BrandLogo />
          </Link>
        </div>

        {/* Center: Desktop Navigation + Search */}
        <nav aria-label="Primary navigation" className="hidden lg:flex lg:items-center lg:gap-1">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="hidden md:flex md:max-w-xs md:flex-1 items-center"
        >
          <label htmlFor="desktop-navbar-search" className="sr-only">
            Search gift cards
          </label>
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="desktop-navbar-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search brands (Apple, Steam...)"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Right Actions: Currency, Cart, Auth/Dashboard/Admin */}
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden sm:flex items-center">
            <label htmlFor="desktop-currency-select" className="sr-only">
              Select currency
            </label>
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
              <select
                id="desktop-currency-select"
                value={currency}
                onChange={(e) => {
                  if (isSupportedCurrency(e.target.value)) {
                    setCurrency(e.target.value);
                  }
                }}
                className="h-11 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {CURRENCY_LABELS[c].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {voucherBalanceUsd > 0 && (
            <Link
              href="/redeem"
              className="hidden xl:inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-xs font-bold text-emerald-800 border border-emerald-200"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>Balance Active</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag (${totalItems} items)`}
            className="relative inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ShoppingBag className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white">
              {totalItems}
            </span>
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Admin</span>
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <UserIcon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <span className="max-w-[96px] truncate">{user.fullName.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 sm:px-3.5 sm:text-sm"
            >
              <UserIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>

      {/* Mobile Slide-Out Navigation Drawer */}
      {drawerOpen && (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            aria-label="Close navigation menu backdrop"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              <form onSubmit={handleSearchSubmit} role="search">
                <label htmlFor="mobile-drawer-search" className="sr-only">
                  Search gift cards
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="mobile-drawer-search"
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search gift cards..."
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900"
                  />
                </div>
              </form>

              <nav aria-label="Mobile links" className="space-y-1">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Home
                </Link>
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/cart"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <span>Cart</span>
                  <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                    {totalItems}
                  </span>
                </Link>
              </nav>

              <div className="border-t border-slate-200 pt-4">
                <label
                  htmlFor="mobile-currency-select"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Country / Currency
                </label>
                <select
                  id="mobile-currency-select"
                  value={currency}
                  onChange={(e) => {
                    if (isSupportedCurrency(e.target.value)) {
                      setCurrency(e.target.value);
                    }
                  }}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-800"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {CURRENCY_LABELS[c].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2">
                {user ? (
                  <>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-sm font-bold text-slate-900">{user.fullName}</p>
                      <p className="truncate text-xs text-slate-600">{user.email}</p>
                    </div>
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setDrawerOpen(false)}
                        className="flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-3.5 text-sm font-semibold text-white"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <Link
                      href="/dashboard"
                      onClick={() => setDrawerOpen(false)}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-800"
                    >
                      <UserIcon className="h-4 w-4 text-indigo-600" />
                      <span>My Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-sm font-semibold text-rose-700"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setDrawerOpen(false)}
                      className="flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-3 text-sm font-semibold text-white"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setDrawerOpen(false)}
                      className="flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-800"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
