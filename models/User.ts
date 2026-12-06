import mongoose, { Schema, type Model, type Types } from "mongoose";

export type UserRole = "user" | "admin";
export type UserStatus = "active" | "suspended";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR";

export interface IUser {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  currency: CurrencyCode;
  isLoggedIn: boolean;
  lastLoginAt: Date | null;
  lastLogoutAt: Date | null;
  loginCount: number;
  lastLoginIp: string;
  lastUserAgent: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },
    currency: {
      type: String,
      enum: ["USD", "EUR", "GBP", "PKR"],
      default: "USD",
    },
    isLoggedIn: { type: Boolean, default: false, index: true },
    lastLoginAt: { type: Date, default: null },
    lastLogoutAt: { type: Date, default: null },
    loginCount: { type: Number, default: 0 },
    lastLoginIp: { type: String, default: "" },
    lastUserAgent: { type: String, default: "" },
  },
  { timestamps: true }
);

UserSchema.index({ isLoggedIn: 1, lastLoginAt: -1 });
UserSchema.index({ role: 1, status: 1 });

export const UserModel: Model<IUser> =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>("User", UserSchema);
