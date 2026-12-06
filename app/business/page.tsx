import React from "react";
import type { Metadata } from "next";
import { Building2, Code2, FileSpreadsheet, Palette, Receipt, ShieldCheck } from "lucide-react";
import { BusinessInquiryForm } from "@/components/business/BusinessInquiryForm";

export const metadata: Metadata = {
  title: "Business & Corporate Gifting",
  description:
    "Send bulk digital gift cards, reward employees, and integrate automated gifting APIs with GoGift.cash for Business.",
};

export default function BusinessPage() {
  const features = [
    {
      icon: FileSpreadsheet,
      title: "Bulk CSV & Instant Dispatch",
      desc: "Upload a spreadsheet of recipients and issue hundreds of Global or Super Gift Cards in one click.",
    },
    {
      icon: Code2,
      title: "RESTful Rewards API",
      desc: "Automate customer cashbacks, loyalty milestones, and referral payouts directly from your app.",
    },
    {
      icon: Palette,
      title: "Custom Brand Covers",
      desc: "Add your company logo, custom greeting message, and corporate color palette at zero extra cost.",
    },
    {
      icon: Receipt,
      title: "Consolidated Invoicing",
      desc: "Monthly net-30 statements, multi-currency billing (USD, EUR, GBP, PKR), and VAT-ready receipts.",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>GoGift.cash Corporate Solutions</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Corporate gifting &amp; employee rewards,{" "}
            <span className="text-rose-600">simplified.</span>
          </h1>

          <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
            Empower HR, marketing, and customer success teams with{" "}
            <strong>The Global Gift Card</strong> and <strong>Super Gift Card</strong>. Let every
            recipient pick from 150+ leading brands in their local currency.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-slate-900">
                    {feat.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              Direct enterprise support: <strong>business@gogift.cash</strong> • General inquiries:{" "}
              <strong>support@gogift.cash</strong>
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <BusinessInquiryForm />
        </div>
      </div>
    </div>
  );
}
