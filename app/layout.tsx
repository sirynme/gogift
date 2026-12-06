import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { GlobalShell } from "@/components/layout/GlobalShell";
import { getSessionFromCookies, type SafeUser } from "@/lib/auth";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gogift.cash"),
  title: {
    default: "GoGift.cash | Global Digital Gift Cards & Instant Redemption",
    template: "%s | GoGift.cash",
  },
  description:
    "Buy, personalize, and redeem instant digital gift cards across 150+ global brands. Send The Global Gift Card or Super Gift Card with free greeting cards.",
  alternates: {
    canonical: "https://gogift.cash",
  },
  openGraph: {
    type: "website",
    url: "https://gogift.cash",
    siteName: "GoGift.cash",
    title: "GoGift.cash | Global Digital Gift Cards & Instant Redemption",
    description:
      "Always quick delivery, free personalized greeting cards, and top global brands at GoGift.cash.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GoGift.cash | Global Digital Gift Cards",
    description:
      "Shop and redeem The Global Gift Card, Super Gift Card, and 24+ leading brands.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4F46E5",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialUser: SafeUser | null = null;
  try {
    initialUser = await getSessionFromCookies();
  } catch {
    initialUser = null;
  }

  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 font-sans text-slate-900">
        <CartProvider initialUser={initialUser}>
          <GlobalShell>{children}</GlobalShell>
        </CartProvider>
      </body>
    </html>
  );
}
