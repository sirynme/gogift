import React from "react";
import type { Metadata } from "next";
import { CheckoutPageClient } from "@/components/shop/CheckoutPageClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your GoGift.cash digital gift card order and voucher redemption.",
};

export default function CheckoutPage() {
  return <CheckoutPageClient />;
}
