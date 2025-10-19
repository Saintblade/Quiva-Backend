import mongoose, { Schema, Model } from "mongoose";
import { ITransactionDocument, ITransactionStatus } from "./transaction.type";

const transactionSchema = new mongoose.Schema<ITransactionDocument>(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    comicId: { type: Schema.Types.ObjectId, ref: "Comic", required: true },
    walletAddress: { type: String, required: true, lowercase: true },
    nftId: { type: Schema.Types.ObjectId, ref: "NFT" },
    txHash: { type: String },
    price: { type: Number, required: true },
    currency: { type: String, default: "HBAR" },
    status: {
      type: String,
      enum: Object.values(ITransactionStatus),
      default: ITransactionStatus.PENDING,
    },
    purchasedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

transactionSchema.index({ walletAddress: 1, comicId: 1 }, { unique: true });
transactionSchema.index({ buyerId: 1, status: 1, purchasedAt: -1 });
transactionSchema.index({ comicId: 1, status: 1, purchasedAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ purchasedAt: -1 });
transactionSchema.index(
  { comicId: 1, buyerId: 1, status: 1 },
  { unique: true }
);

export const TransactionModel: Model<ITransactionDocument> =
  mongoose.model<ITransactionDocument>("Transaction", transactionSchema);
