import mongoose from "mongoose";

export enum ITransactionStatus {
  PENDING = "PENDING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
}

export interface ITransaction {
  buyerId: mongoose.Types.ObjectId;
  comicId: mongoose.Types.ObjectId;
  walletAddress: string;
  nftId: mongoose.Types.ObjectId;
  txHash?: string;
  price: number;
  currency: string;
  status: ITransactionStatus;
  purchasedAt: Date;
}

export interface ITransactionDocument extends ITransaction, mongoose.Document {
  _id: mongoose.Types.ObjectId;
}

export type TTransactionID = ITransactionDocument["_id"];

export type TTransactionRead = Omit<ITransaction, "createdAt">;

export type TTransactionCreate = Omit<
  ITransaction,
  "createdAt" | "updatedAt" | "_id" | "purchasedAt" | "status"
>;
