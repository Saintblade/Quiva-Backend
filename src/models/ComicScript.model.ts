import mongoose, { Schema, Document } from 'mongoose';

export interface IComicScript extends Document {
  comicId: mongoose.Types.ObjectId;
  creatorId: mongoose.Types.ObjectId;
  title: string;
  frames: {
    frameNumber: number;
    description: string;
    dialogue?: string;
    characterNotes?: string;
  }[];
  characters: {
    name: string;
    description: string;
  }[];
  savedAt: Date;
}

const comicScriptSchema = new Schema<IComicScript>({
  comicId: {
    type: Schema.Types.ObjectId,
    ref: 'Comic',
    required: true
  },
  creatorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  frames: [{
    frameNumber: Number,
    description: String,
    dialogue: String,
    characterNotes: String
  }],
  characters: [{
    name: String,
    description: String
  }],
  savedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IComicScript>('ComicScript', comicScriptSchema);