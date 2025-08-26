import mongoose, { Schema, Document } from 'mongoose';

export interface IChapter extends Document {
  comicId: mongoose.Types.ObjectId;
  chapterNumber: number;
  title: string;
  pages: string[]; // Array of page URLs
  createdAt: Date;
}

const chapterSchema = new Schema<IChapter>({
  comicId: {
    type: Schema.Types.ObjectId,
    ref: 'Comic',
    required: true
  },
  chapterNumber: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  pages: [String], // For MVP, just store URLs
  createdAt: { type: Date, default: Date.now }
});




export default mongoose.model<IChapter>('Chapter', chapterSchema);
