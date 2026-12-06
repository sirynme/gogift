import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { CurrencyCode } from "./User";

export type VoucherType = "global" | "super";
export type VoucherStatus = "active" | "partially_redeemed" | "redeemed" | "expired";

export interface IVoucher {
  _id: Types.ObjectId;
  code: string;
  pin: string | null;
  type: VoucherType;
  initialAmount: number;
  remainingBalance: number;
  currency: CurrencyCode;
  status: VoucherStatus;
  redeemedBy: Types.ObjectId | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const VoucherSchema = new Schema<IVoucher>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    pin: { type: String, default: null, trim: true },
    type: {
      type: String,
      enum: ["global", "super"],
      required: true,
    },
    initialAmount: { type: Number, required: true, min: 1 },
    remainingBalance: { type: Number, required: true, min: 0 },
    currency: {
      type: String,
      enum: ["USD", "EUR", "GBP", "PKR"],
      default: "USD",
    },
    status: {
      type: String,
      enum: ["active", "partially_redeemed", "redeemed", "expired"],
      default: "active",
      index: true,
    },
    redeemedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

VoucherSchema.index({ status: 1, expiresAt: 1 });

export const VoucherModel: Model<IVoucher> =
  (mongoose.models.Voucher as Model<IVoucher> | undefined) ??
  mongoose.model<IVoucher>("Voucher", VoucherSchema);
