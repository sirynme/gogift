import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { DeliveryType } from "./GiftCard";
import type { CurrencyCode } from "./User";

export type OrderStatus = "completed" | "pending" | "refunded";

export interface IOrderItem {
  giftCardId: Types.ObjectId;
  slug: string;
  name: string;
  brand: string;
  amount: number;
  quantity: number;
  deliveryType: DeliveryType;
  recipientEmail: string;
  greetingMessage: string;
  greetingTheme: string;
  issuedCode: string;
}

export interface IOrder {
  _id: Types.ObjectId;
  orderNumber: string;
  userId: Types.ObjectId | null;
  customerEmail: string;
  items: IOrderItem[];
  voucherCodesApplied: string[];
  voucherDiscount: number;
  totalAmount: number;
  amountPaid: number;
  currency: CurrencyCode;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    giftCardId: { type: Schema.Types.ObjectId, ref: "GiftCard", required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    quantity: { type: Number, required: true, min: 1 },
    deliveryType: {
      type: String,
      enum: ["email", "sms", "physical"],
      default: "email",
    },
    recipientEmail: { type: String, required: true, lowercase: true, trim: true },
    greetingMessage: { type: String, default: "", maxlength: 300 },
    greetingTheme: { type: String, default: "celebration" },
    issuedCode: { type: String, required: true },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    customerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    items: { type: [OrderItemSchema], required: true },
    voucherCodesApplied: { type: [String], default: [] },
    voucherDiscount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, required: true, min: 0 },
    currency: {
      type: String,
      enum: ["USD", "EUR", "GBP", "PKR"],
      default: "USD",
    },
    status: {
      type: String,
      enum: ["completed", "pending", "refunded"],
      default: "completed",
      index: true,
    },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ userId: 1, createdAt: -1 });

export const OrderModel: Model<IOrder> =
  (mongoose.models.Order as Model<IOrder> | undefined) ??
  mongoose.model<IOrder>("Order", OrderSchema);
