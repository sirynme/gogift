export const GIFT_CARD_CATEGORIES = [
  "Super & Global",
  "Shopping",
  "Gaming",
  "Food & Dining",
  "Fashion",
  "Travel & Experiences",
  "Entertainment",
  "Tech",
] as const;

export type GiftCardCategory = (typeof GIFT_CARD_CATEGORIES)[number];
export type DeliveryType = "email" | "sms" | "physical";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR";

export const GREETING_THEMES = [
  { id: "celebration", label: "Celebration", bg: "from-indigo-600 to-rose-500", emoji: "🎉" },
  { id: "birthday", label: "Birthday", bg: "from-amber-500 to-rose-600", emoji: "🎂" },
  { id: "thankyou", label: "Thank You", bg: "from-emerald-600 to-teal-600", emoji: "💐" },
  { id: "congrats", label: "Congratulations", bg: "from-violet-600 to-indigo-600", emoji: "🥂" },
] as const;
