import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { CurrencyCode } from "./User";
import {
  GIFT_CARD_CATEGORIES,
  type DeliveryType,
  type GiftCardCategory,
} from "@/lib/constants";

export { GIFT_CARD_CATEGORIES, type DeliveryType, type GiftCardCategory };

export interface IGiftCard {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  brand: string;
  category: GiftCardCategory;
  description: string;
  redemptionInstructions: string;
  denominations: number[];
  minAmount: number;
  maxAmount: number;
  currency: CurrencyCode;
  deliveryTypes: DeliveryType[];
  featured: boolean;
  popular: boolean;
  accentColor: string;
  logoText: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GiftCardSchema = new Schema<IGiftCard>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: GIFT_CARD_CATEGORIES,
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    redemptionInstructions: { type: String, required: true },
    denominations: { type: [Number], required: true },
    minAmount: { type: Number, required: true, min: 1 },
    maxAmount: { type: Number, required: true, min: 1 },
    currency: {
      type: String,
      enum: ["USD", "EUR", "GBP", "PKR"],
      default: "USD",
    },
    deliveryTypes: {
      type: [String],
      enum: ["email", "sms", "physical"],
      default: ["email", "sms"],
    },
    featured: { type: Boolean, default: false, index: true },
    popular: { type: Boolean, default: false, index: true },
    accentColor: { type: String, required: true, default: "#4F46E5" },
    logoText: { type: String, required: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

GiftCardSchema.index({ name: "text", brand: "text", description: "text", category: "text" });
GiftCardSchema.index({ active: 1, category: 1, popular: -1 });

export const GiftCardModel: Model<IGiftCard> =
  (mongoose.models.GiftCard as Model<IGiftCard> | undefined) ??
  mongoose.model<IGiftCard>("GiftCard", GiftCardSchema);
