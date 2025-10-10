import mongoose, { Schema, Document } from "mongoose";

export enum MintStatus {
  PENDING = "pending",
  MINTED = "minted",
  FAILED = "failed",
}

export interface INFT {
  comicId: mongoose.Types.ObjectId;
  price: number;
  mintStatus: MintStatus;
  tokenId?: string;
  metadataCid?: string;
  contractAddress?: string;
  maxSupply?: number;
  currentSupply?: number;
  royaltyPercentage?: number;
}
export interface INFTDocument extends INFT, Document {
  _id: mongoose.Types.ObjectId;
}

export type TNftID = INFTDocument["_id"];

export type TNftRead = Omit<INFT, "createdAt" | "updatedAt">;

export type TNftCreate = Omit<INFT, "createdAt" | "updatedAt">;
export type TNftUpdate = Partial<TNftCreate>;
