import mongoose, { Schema, type Model, type Types } from "mongoose";

export type InquiryStatus = "new" | "contacted";

export interface IBusinessInquiry {
  _id: Types.ObjectId;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  estimatedVolume: string;
  message: string;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessInquirySchema = new Schema<IBusinessInquiry>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    estimatedVolume: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["new", "contacted"],
      default: "new",
      index: true,
    },
  },
  { timestamps: true }
);

BusinessInquirySchema.index({ createdAt: -1 });

export const BusinessInquiryModel: Model<IBusinessInquiry> =
  (mongoose.models.BusinessInquiry as Model<IBusinessInquiry> | undefined) ??
  mongoose.model<IBusinessInquiry>("BusinessInquiry", BusinessInquirySchema);
