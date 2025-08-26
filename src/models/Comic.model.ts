import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IComic {
  creatorId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  coverImage?: string;
  genre: string[];
  tags?: string[];
  
  // Creation method
  creationType: 'script' | 'upload';
  
  // Content
  chapters: mongoose.Types.ObjectId[];
  totalPages: number;
  
  // Publishing
  status: 'draft' | 'published';
  publishType?: 'free' | 'nft';
  price?: number;
  
  // NFT Details (if minted)
  nftDetails?: {
    mintStatus: 'pending' | 'minted' | 'failed';
    tokenId?: string;
    contractAddress?: string;
    maxSupply?: number;
    currentSupply?: number;
    royaltyPercentage?: number;
  };
  
  // Stats
  views: number;
  likes: number;
  
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface IComicDocument extends IComic, Document {
  _id: mongoose.Types.ObjectId;
}

const comicSchema = new Schema<IComicDocument>({
  creatorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  coverImage: String,
  genre: {
    type: [String],
    required: true
  },
  tags: [String],
  
  creationType: {
    type: String,
    enum: ['script', 'upload'],
    required: true
  },
  
  chapters: [{
    type: Schema.Types.ObjectId,
    ref: 'Chapter'
  }],
  totalPages: {
    type: Number,
    default: 0
  },
  
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  },
  publishType: {
    type: String,
    enum: ['free', 'nft']
  },
  price: Number,
  
  nftDetails: {
    mintStatus: {
      type: String,
      enum: ['pending', 'minted', 'failed']
    },
    tokenId: String,
    contractAddress: String,
    maxSupply: Number,
    currentSupply: { type: Number, default: 0 },
    royaltyPercentage: { type: Number, default: 10 }
  },
  
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  publishedAt: Date
});

const Comic: Model<IComicDocument> = mongoose.model<IComicDocument>('Comic', comicSchema);
export default Comic;