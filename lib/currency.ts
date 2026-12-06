import type { CurrencyCode } from "@/models/User";

export const SUPPORTED_CURRENCIES: readonly CurrencyCode[] = [
  "USD",
  "EUR",
  "GBP",
  "PKR",
] as const;

export const CURRENCY_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  PKR: 278,
};

export const CURRENCY_LABELS: Record<CurrencyCode, { symbol: string; label: string; flag: string }> = {
  USD: { symbol: "$", label: "USD ($)", flag: "US" },
  EUR: { symbol: "€", label: "EUR (€)", flag: "EU" },
  GBP: { symbol: "£", label: "GBP (£)", flag: "UK" },
  PKR: { symbol: "Rs ", label: "PKR (Rs)", flag: "PK" },
};

export function isSupportedCurrency(value: unknown): value is CurrencyCode {
  return (
    typeof value === "string" &&
    (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
  );
}

export function convertFromUSD(amountUsd: number, targetCurrency: CurrencyCode): number {
  const rate = CURRENCY_RATES[targetCurrency] ?? 1;
  const converted = amountUsd * rate;
  return targetCurrency === "PKR"
    ? Math.round(converted)
    : Math.round(converted * 100) / 100;
}

export function convertToUSD(amount: number, sourceCurrency: CurrencyCode): number {
  const rate = CURRENCY_RATES[sourceCurrency] ?? 1;
  return Math.round((amount / rate) * 100) / 100;
}

export function formatMoney(amountUsd: number, currency: CurrencyCode = "USD"): string {
  const converted = convertFromUSD(amountUsd, currency);
  const locales: Record<CurrencyCode, string> = {
    USD: "en-US",
    EUR: "en-IE",
    GBP: "en-GB",
    PKR: "en-PK",
  };
  return new Intl.NumberFormat(locales[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "PKR" ? 0 : 2,
    maximumFractionDigits: currency === "PKR" ? 0 : 2,
  }).format(converted);
}

export function formatRawMoney(amount: number, currency: CurrencyCode = "USD"): string {
  const locales: Record<CurrencyCode, string> = {
    USD: "en-US",
    EUR: "en-IE",
    GBP: "en-GB",
    PKR: "en-PK",
  };
  return new Intl.NumberFormat(locales[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "PKR" ? 0 : 2,
    maximumFractionDigits: currency === "PKR" ? 0 : 2,
  }).format(amount);
}
