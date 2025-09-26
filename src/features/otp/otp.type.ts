import { Types, Document, Model } from "mongoose";
export interface SendOTPRequest {
  email: string;
}

export interface VerifyOTPRequest {
  email: string;
  code: string;
}

export interface IOTP {
  userId: Types.ObjectId;
  email?: string;
  code: string;
  createdAt?: Date;
  expiresAt: Date;
}

export interface IOTPDocument extends IOTP, Document<Types.ObjectId> {
  _id: Types.ObjectId;
}

export interface IOTPModel extends Model<IOTPDocument> {}
