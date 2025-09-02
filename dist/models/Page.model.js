"use strict";
// import mongoose, { Schema, Document } from 'mongoose';
// export interface IPage extends Document {
//   chapterId: mongoose.Types.ObjectId;
//   pageNumber: number;
//   imageUrl: string;
//   thumbnailUrl: string;
//   width: number;
//   height: number;
//   fileSize: number;
//   fileType: string;
//   // For editor-created pages
//   panels?: Array<{
//     id: string;
//     x: number;
//     y: number;
//     width: number;
//     height: number;
//     content?: string;
//     dialogues?: Array<{
//       text: string;
//       x: number;
//       y: number;
//       style?: any;
//     }>;
//   }>;
//   createdAt: Date;
//   updatedAt: Date;
// }
// const PageSchema = new Schema({
//   chapterId: {
//     type: Schema.Types.ObjectId,
//     ref: 'Chapter',
//     required: true,
//     index: true
//   },
//   pageNumber: {
//     type: Number,
//     required: true
//   },
//   imageUrl: {
//     type: String,
//     required: true
//   },
//   thumbnailUrl: {
//     type: String,
//     required: true
//   },
//   width: {
//     type: Number,
//     required: true
//   },
//   height: {
//     type: Number,
//     required: true
//   },
//   fileSize: {
//     type: Number,
//     required: true
//   },
//   fileType: {
//     type: String,
//     default: 'image/jpeg'
//   },
//   panels: [{
//     id: String,
//     x: Number,
//     y: Number,
//     width: Number,
//     height: Number,
//     content: String,
//     dialogues: [{
//       text: String,
//       x: Number,
//       y: Number,
//       style: Schema.Types.Mixed
//     }]
//   }],
//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now }
// });
// // Compound index for unique page numbers per chapter
// PageSchema.index({ chapterId: 1, pageNumber: 1 }, { unique: true });
// export const Page = mongoose.model<IPage>('Page', PageSchema);
