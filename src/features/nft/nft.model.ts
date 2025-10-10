import mongoose, { Schema } from "mongoose";
import { INFT, INFTDocument, MintStatus } from "./nft.type";

const nftSchema = new mongoose.Schema<INFTDocument>(
  {
    comicId: { type: Schema.Types.ObjectId, ref: "Comic", required: true },
    mintStatus: {
      type: String,
      enum: Object.values(MintStatus),
      default: MintStatus.PENDING,
    },
    price: { type: Number, default: 0.01 },
        metadataCid: { type: String },
    tokenId: String,
    contractAddress: String,
    maxSupply: Number,
    currentSupply: { type: Number, default: 0 },
    royaltyPercentage: { type: Number, default: 10 },
  },
  { timestamps: true }
);

export const NFTModel = mongoose.model<INFTDocument>("NFT", nftSchema);
