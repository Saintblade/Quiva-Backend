"use strict";
// import mongoose, { Schema, Document } from 'mongoose';
// export interface ILibrary extends Document {
//   userId: mongoose.Types.ObjectId;
//   comicId: mongoose.Types.ObjectId;
//   ownership: 'free' | 'purchased';
//   purchaseDate?: Date;
//   transactionId?: mongoose.Types.ObjectId;
//   lastReadChapter?: number;
//   lastReadPage?: number;
//   readingProgress: number;
//   totalReadTime: number; // in minutes
//   isFavorite: boolean;
//   rating?: number;
//   review?: string;
//   notes?: string;
//   bookmarks: Array<{
//     chapterId: string;
//     pageNumber: number;
//     note?: string;
//     createdAt: Date;
//   }>;
//   canResell: boolean;
//   resalePrice?: number;
//   isListed: boolean;
//   addedAt: Date;
//   lastReadAt?: Date;
// }
// const LibrarySchema = new Schema({
//   userId: {
//     type: Schema.Types.ObjectId,
//     ref: 'User',
//     required: true,
//     index: true
//   },
//   comicId: {
//     type: Schema.Types.ObjectId,
//     ref: 'Comic',
//     required: true,
//     index: true
//   },
//   ownership: {
//     type: String,
//     enum: ['free', 'purchased'],
//     required: true
//   },
//   purchaseDate: Date,
//   transactionId: {
//     type: Schema.Types.ObjectId,
//     ref: 'Transaction'
//   },
//   lastReadChapter: { type: Number, default: 0 },
//   lastReadPage: { type: Number, default: 0 },
//   readingProgress: { type: Number, default: 0, min: 0, max: 100 },
//   totalReadTime: { type: Number, default: 0 },
//   isFavorite: { type: Boolean, default: false, index: true },
//   rating: { type: Number, min: 1, max: 5 },
//   review: String,
//   notes: String,
//   bookmarks: [{
//     chapterId: String,
//     pageNumber: Number,
//     note: String,
//     createdAt: { type: Date, default: Date.now }
//   }],
//   canResell: { type: Boolean, default: false },
//   resalePrice: Number,
//   isListed: { type: Boolean, default: false, index: true },
//   addedAt: { type: Date, default: Date.now, index: true },
//   lastReadAt: Date
// });
// // Compound unique index
// LibrarySchema.index({ userId: 1, comicId: 1 }, { unique: true });
// LibrarySchema.index({ userId: 1, isFavorite: 1, addedAt: -1 });
// export const Library = mongoose.model<ILibrary>('Library', LibrarySchema);
