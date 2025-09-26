import mongoose, { Schema } from "mongoose";
import { IOTPDocument, IOTPModel } from "./otp.type";

const OTPSchema = new Schema<IOTPDocument, IOTPModel>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    email: { type: String },
    code: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

OTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OTPModel = mongoose.model<IOTPDocument, IOTPModel>("OTP", OTPSchema);
