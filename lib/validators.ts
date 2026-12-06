import { z } from "zod";
import { GIFT_CARD_CATEGORIES } from "@/models/GiftCard";

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name is too long"),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password is too long"),
  currency: z.enum(["USD", "EUR", "GBP", "PKR"]).optional().default("USD"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128),
});

export const voucherValidateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Voucher code is too short")
    .max(40, "Voucher code is too long")
    .regex(/^[A-Z0-9-]+$/, "Voucher code may only contain letters, numbers, and hyphens"),
  pin: z
    .string()
    .trim()
    .max(16, "PIN is too long")
    .optional()
    .default(""),
});

export const orderItemInputSchema = z.object({
  giftCardId: z.string().trim().min(1),
  amount: z.number().finite().min(1).max(10000),
  quantity: z.number().int().min(1).max(50),
  deliveryType: z.enum(["email", "sms", "physical"]).default("email"),
  recipientEmail: z.string().trim().email("Valid recipient email is required").toLowerCase(),
  greetingMessage: z.string().trim().max(300).optional().default(""),
  greetingTheme: z.string().trim().max(40).optional().default("celebration"),
});

export const createOrderSchema = z.object({
  customerEmail: z.string().trim().email("Valid billing email is required").toLowerCase(),
  currency: z.enum(["USD", "EUR", "GBP", "PKR"]).optional().default("USD"),
  items: z.array(orderItemInputSchema).min(1, "At least one gift card is required").max(20),
  vouchers: z
    .array(
      z.object({
        code: z.string().trim().toUpperCase().min(4).max(40),
        pin: z.string().trim().max(16).optional().default(""),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

export const businessInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  company: z.string().trim().min(2, "Company name is required").max(140),
  email: z.string().trim().email("Please enter a valid work email").toLowerCase(),
  phone: z.string().trim().max(40).optional().default(""),
  estimatedVolume: z.string().trim().min(1, "Please select estimated annual volume").max(80),
  message: z.string().trim().min(10, "Please share a few details (min 10 characters)").max(2000),
});

export const adminUpdateUserSchema = z.object({
  status: z.enum(["active", "suspended"]).optional(),
  forceLogout: z.boolean().optional(),
});

export const adminCreateVoucherSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4)
    .max(40)
    .regex(/^[A-Z0-9-]+$/, "Use letters, numbers, and hyphens only"),
  pin: z.string().trim().max(16).optional().nullable(),
  type: z.enum(["global", "super"]),
  initialAmount: z.number().finite().min(5).max(10000),
  currency: z.enum(["USD", "EUR", "GBP", "PKR"]).optional().default("USD"),
  expiresAt: z.string().datetime().optional(),
});

export const adminCreateGiftCardSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(100),
  brand: z.string().trim().min(2).max(80),
  category: z.enum(GIFT_CARD_CATEGORIES),
  description: z.string().trim().min(10).max(1000),
  redemptionInstructions: z.string().trim().min(5).max(1000),
  denominations: z.array(z.number().positive()).min(1),
  minAmount: z.number().positive(),
  maxAmount: z.number().positive(),
  currency: z.enum(["USD", "EUR", "GBP", "PKR"]).optional().default("USD"),
  deliveryTypes: z.array(z.enum(["email", "sms", "physical"])).min(1),
  featured: z.boolean().optional().default(false),
  popular: z.boolean().optional().default(false),
  accentColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/).default("#4F46E5"),
  logoText: z.string().trim().min(1).max(30),
  active: z.boolean().optional().default(true),
});

export const adminUpdateGiftCardSchema = adminCreateGiftCardSchema.partial();

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  currency: z.enum(["USD", "EUR", "GBP", "PKR"]).optional(),
});
