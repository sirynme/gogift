import mongoose, { Schema, type Model, type Types } from "mongoose";

export type LoginAction = "login" | "logout" | "failed_login";

export interface ILoginLog {
  _id: Types.ObjectId;
  userId: Types.ObjectId | null;
  email: string;
  role: "user" | "admin" | "unknown";
  action: LoginAction;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

const LoginLogSchema = new Schema<ILoginLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    role: {
      type: String,
      enum: ["user", "admin", "unknown"],
      default: "user",
    },
    action: {
      type: String,
      enum: ["login", "logout", "failed_login"],
      required: true,
      index: true,
    },
    ipAddress: { type: String, default: "unknown" },
    userAgent: { type: String, default: "unknown" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LoginLogSchema.index({ createdAt: -1 });
LoginLogSchema.index({ userId: 1, createdAt: -1 });

export const LoginLogModel: Model<ILoginLog> =
  (mongoose.models.LoginLog as Model<ILoginLog> | undefined) ??
  mongoose.model<ILoginLog>("LoginLog", LoginLogSchema);
