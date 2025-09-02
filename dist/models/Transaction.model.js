"use strict";
// import mongoose, { Schema, Document } from 'mongoose';
// export interface ITransaction extends Document {
//   type: 'purchase' | 'resale' | 'royalty' | 'withdrawal';
//   comicId?: mongoose.Types.ObjectId;
//   buyerId?: mongoose.Types.ObjectId;
//   sellerId: mongoose.Types.ObjectId;
//   price: number;
//   currency: string;
//   platformFee: number;
//   creatorRoyalty?: number;
//   netAmount: number;
//   paymentMethod?: 'wallet' | 'stripe' | 'crypto';
//   transactionHash?: string;
//   blockNumber?: number;
//   status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
//   failureReason?: string;
//   metadata?: any;
//   createdAt: Date;
//   completedAt?: Date;
// }
// const TransactionSchema = new Schema({
//   type: {
//     type: String,
//     enum: ['purchase', 'resale', 'royalty', 'withdrawal'],
//     required: true,
//     index: true
//   },
//   comicId: {
//     type: Schema.Types.ObjectId,
//     ref: 'Comic',
//     index: true
//   },
//   buyerId: {
//     type: Schema.Types.ObjectId,
//     ref: 'User',
//     index: true
//   },
//   sellerId: {
//     type: Schema.Types.ObjectId,
//     ref: 'User',
//     required: true,
//     index: true
//   },
//   price: {
//     type: Number,
//     required: true,
//     min: 0
//   },
//   currency: {
//     type: String,
//     required: true,
//     enum: ['USDT', 'ETH', 'MATIC', 'USD']
//   },
//   platformFee: {
//     type: Number,
//     required: true,
//     min: 0
//   },
//   creatorRoyalty: {
//     type: Number,
//     default: 0
//   },
//   netAmount: {
//     type: Number,
//     required: true
//   },
//   paymentMethod: {
//     type: String,
//     enum: ['wallet', 'stripe', 'crypto']
//   },
//   transactionHash: String,
//   blockNumber: Number,
//   status: {
//     type: String,
//     enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
//     default: 'pending',
//     index: true
//   },
//   failureReason: String,
//   metadata: Schema.Types.Mixed,
//   createdAt: { type: Date, default: Date.now, index: true },
//   completedAt: Date
// });
// // Indexes for reporting
// TransactionSchema.index({ status: 1, createdAt: -1 });
// TransactionSchema.index({ sellerId: 1, type: 1, createdAt: -1 });
// export const Transaction = mongoose.model<ITransaction>('Transaction', TransactionSchema);
