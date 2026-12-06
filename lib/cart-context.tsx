"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CurrencyCode } from "@/models/User";
import type { DeliveryType } from "@/models/GiftCard";
import type { SafeUser } from "@/lib/auth";
import { isSupportedCurrency } from "@/lib/currency";

export interface CartItem {
  id: string;
  giftCardId: string;
  slug: string;
  name: string;
  brand: string;
  accentColor: string;
  logoText: string;
  amount: number;
  quantity: number;
  deliveryType: DeliveryType;
  recipientEmail: string;
  greetingMessage: string;
  greetingTheme: string;
}

export interface AppliedVoucher {
  code: string;
  pin: string;
  type: "global" | "super";
  remainingBalance: number;
  currency: CurrencyCode;
  pinOptional: boolean;
}

interface CartContextValue {
  items: CartItem[];
  vouchers: AppliedVoucher[];
  currency: CurrencyCode;
  user: SafeUser | null;
  authLoading: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setCurrency: (currency: CurrencyCode) => void;
  addToCart: (item: Omit<CartItem, "id">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  addVoucher: (voucher: AppliedVoucher) => void;
  removeVoucher: (code: string) => void;
  clearVouchers: () => void;
  refreshUser: () => Promise<SafeUser | null>;
  logout: () => Promise<void>;
  totalItems: number;
  subtotalUsd: number;
  voucherBalanceUsd: number;
  voucherAppliedUsd: number;
  remainingPayableUsd: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "gogift_cash_cart_v1";
const VOUCHERS_KEY = "gogift_cash_vouchers_v1";
const CURRENCY_KEY = "gogift_cash_currency_v1";

export function CartProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: SafeUser | null;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [vouchers, setVouchers] = useState<AppliedVoucher[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>(initialUser?.currency ?? "USD");
  const [user, setUser] = useState<SafeUser | null>(initialUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const hydrateFromStorage = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const savedCart = localStorage.getItem(CART_KEY);
        if (savedCart) {
          const parsed = JSON.parse(savedCart) as CartItem[];
          if (Array.isArray(parsed)) setItems(parsed);
        }
        const savedVouchers = localStorage.getItem(VOUCHERS_KEY);
        if (savedVouchers) {
          const parsed = JSON.parse(savedVouchers) as AppliedVoucher[];
          if (Array.isArray(parsed)) setVouchers(parsed);
        }
        const savedCurrency = localStorage.getItem(CURRENCY_KEY);
        if (savedCurrency && isSupportedCurrency(savedCurrency)) {
          setCurrencyState(savedCurrency);
        }
      } catch {
        // Ignore storage parse failures
      } finally {
        if (active) setHydrated(true);
      }
    };
    void hydrateFromStorage();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(VOUCHERS_KEY, JSON.stringify(vouchers));
    } catch {
      // Ignore storage quota errors
    }
  }, [vouchers, hydrated]);

  const setCurrency = useCallback((nextCurrency: CurrencyCode) => {
    setCurrencyState(nextCurrency);
    try {
      localStorage.setItem(CURRENCY_KEY, nextCurrency);
    } catch {
      // Ignore
    }
  }, []);

  const refreshUser = useCallback(async (): Promise<SafeUser | null> => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as { user: SafeUser | null };
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, "id">) => {
    const id = `${item.giftCardId}-${item.amount}-${item.deliveryType}-${item.recipientEmail}-${Date.now()}`;
    setItems((prev) => [...prev, { ...item, id }]);
    setCartOpen(true);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.min(50, Math.max(1, quantity)) } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const addVoucher = useCallback((voucher: AppliedVoucher) => {
    setVouchers((prev) => {
      const filtered = prev.filter((v) => v.code !== voucher.code);
      return [...filtered, voucher];
    });
  }, []);

  const removeVoucher = useCallback((code: string) => {
    setVouchers((prev) => prev.filter((v) => v.code !== code));
  }, []);

  const clearVouchers = useCallback(() => {
    setVouchers([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalUsd = Math.round(
      items.reduce((sum, item) => sum + item.amount * item.quantity, 0) * 100
    ) / 100;
    const voucherBalanceUsd = Math.round(
      vouchers.reduce((sum, v) => sum + v.remainingBalance, 0) * 100
    ) / 100;
    const voucherAppliedUsd = Math.min(subtotalUsd, voucherBalanceUsd);
    const remainingPayableUsd = Math.max(
      0,
      Math.round((subtotalUsd - voucherAppliedUsd) * 100) / 100
    );

    return {
      items,
      vouchers,
      currency,
      user,
      authLoading,
      cartOpen,
      setCartOpen,
      setCurrency,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      addVoucher,
      removeVoucher,
      clearVouchers,
      refreshUser,
      logout,
      totalItems,
      subtotalUsd,
      voucherBalanceUsd,
      voucherAppliedUsd,
      remainingPayableUsd,
    };
  }, [
    items,
    vouchers,
    currency,
    user,
    authLoading,
    cartOpen,
    setCurrency,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    addVoucher,
    removeVoucher,
    clearVouchers,
    refreshUser,
    logout,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
