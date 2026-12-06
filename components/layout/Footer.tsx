import React from "react";
import Link from "next/link";
import { Mail, ShieldCheck, Globe } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo inverted />
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Send instant digital gift cards, personalized greeting cards, and multi-brand Global
              &amp; Super Gift Cards worldwide via GoGift.cash.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Instant verified digital delivery</span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Shop &amp; Redeem
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="inline-flex min-h-[32px] items-center hover:text-white">
                  All Gift Cards
                </Link>
              </li>
              <li>
                <Link
                  href="/gift-cards/the-global-gift-card"
                  className="inline-flex min-h-[32px] items-center hover:text-white"
                >
                  The Global Gift Card
                </Link>
              </li>
              <li>
                <Link
                  href="/gift-cards/super-gift-card"
                  className="inline-flex min-h-[32px] items-center hover:text-white"
                >
                  Super Gift Card
                </Link>
              </li>
              <li>
                <Link href="/redeem" className="inline-flex min-h-[32px] items-center hover:text-white">
                  Redeem a Gift Card
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/business" className="inline-flex min-h-[32px] items-center hover:text-white">
                  Business &amp; Corporate
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="inline-flex min-h-[32px] items-center hover:text-white">
                  My Gift Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="inline-flex min-h-[32px] items-center hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="inline-flex min-h-[32px] items-center hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Support &amp; Sales
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="mailto:support@gogift.cash"
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-rose-400" aria-hidden="true" />
                  <span>support@gogift.cash</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:business@gogift.cash"
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-white"
                >
                  <Globe className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                  <span>business@gogift.cash</span>
                </a>
              </li>
              <li className="text-xs text-slate-400">
                Available in USD, EUR, GBP, and PKR with instant global redemption at{" "}
                <span className="text-slate-200">https://gogift.cash</span>.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} GoGift.cash. All rights reserved.</p>
          <p>Always quick delivery • Free greeting card • Global brands</p>
        </div>
      </div>
    </footer>
  );
}
