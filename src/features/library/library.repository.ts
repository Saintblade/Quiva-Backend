import mongoose, { Schema } from 'mongoose';

interface ILibrary {
  userId: mongoose.Types.ObjectId;
  comicId: mongoose.Types.ObjectId;
  ownership: 'free' | 'purchased';
  purchaseDate?: Date;
  transactionId?: mongoose.Types.ObjectId;
  canResell: boolean;
  resalePrice?: number;
  isListed: boolean;
  addedAt: Date;
  lastReadAt?: Date;
}

const librarySchema = new mongoose.Schema<ILibrary>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  comicId: {
    type: Schema.Types.ObjectId,
    ref: 'Comic',
    required: true,
    index: true
  },
  ownership: {
    type: String,
    enum: ['free', 'purchased'],
    required: true
  },
  purchaseDate: Date,
  transactionId: {
    type: Schema.Types.ObjectId,
    ref: 'Transaction'
  },
  canResell: { type: Boolean, default: false },
  resalePrice: Number,
  isListed: { type: Boolean, default: false },
  addedAt: { type: Date, default: Date.now },
  lastReadAt: Date
}, { timestamps: true });

// Compound unique index
librarySchema.index({ userId: 1, comicId: 1 }, { unique: true });

export const LibraryModel = mongoose.model<ILibrary>('Library', librarySchema);