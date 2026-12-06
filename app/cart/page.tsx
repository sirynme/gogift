import React from "react";
import type { Metadata } from "next";
import { CartPageClient } from "@/components/shop/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected digital gift cards and applied GoGift.cash vouchers.",
};

export default function CartPage() {
  return <CartPageClient />;
}
