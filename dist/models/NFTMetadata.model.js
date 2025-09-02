"use strict";
// import mongoose, { Schema, Document } from 'mongoose';
// export interface INFTMetadata extends Document {
//   comicId: mongoose.Types.ObjectId;
//   tokenId: string;
//   contractAddress: string;
//   metadataURI: string;
//   ipfsHash: string;
//   maxSupply: number;
//   currentSupply: number;
//   price: number;
//   royaltyPercentage: number;
//   creator: mongoose.Types.ObjectId;
//   metadata: any;
//   owners: Array<{
//     user: mongoose.Types.ObjectId;
//     quantity: number;
//     acquiredAt: Date;
//     purchasePrice: number;
//   }>;
//   burnHistory: Array<{
//     user: mongoose.Types.ObjectId;
//     burnedAt: Date;
//     transactionHash: string;
//   }>;
//   createdAt: Date;
//   updatedAt: Date;
// }
// const NFTMetadataSchema = new Schema({
//   comicId: {
//     type: Schema.Types.ObjectId,
//     ref: 'Comic',
//     required: true,
//     unique: true
//   },
//   tokenId: {
//     type: String,
//     required: true,
//     index: true
//   },
//   contractAddress: {
//     type: String,
//     required: true,
//     lowercase: true
//   },
//   metadataURI: {
//     type: String,
//     required: true
//   },
//   ipfsHash: {
//     type: String,
//     required: true
//   },
//   maxSupply: {
//     type: Number,
//     required: true
//   },
//   currentSupply: {
//     type: Number,
//     default: 0
//   },
//   price: {
//     type: Number,
//     required: true
//   },
//   royaltyPercentage: {
//     type: Number,
//     default: 10
//   },
//   creator: {
//     type: Schema.Types.ObjectId,
//     ref: 'User',
//     required: true
//   },
//   metadata: Schema.Types.Mixed,
//   owners: [{
//     user: { type: Schema.Types.ObjectId, ref: 'User' },
//     quantity: Number,
//     acquiredAt: Date,
//     purchasePrice: Number
//   }],
//   burnHistory: [{
//     user: { type: Schema.Types.ObjectId, ref: 'User' },
//     burnedAt: Date,
//     transactionHash: String
//   }],
//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now }
// });
// export const NFTMetadata = mongoose.model<INFTMetadata>('NFTMetadata', NFTMetadataSchema);
