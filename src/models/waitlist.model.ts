
import mongoose, { Schema, Document } from 'mongoose';

export interface IWaitlist extends Document {
  email: string;
  verified: boolean;
  verificationToken?: string;
  tokenExpiry?: Date;
  position: number;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const waitlistSchema = new Schema<IWaitlist>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  verified: {
    type: Boolean,
    default: false,
    index: true
  },
  verificationToken: {
    type: String,
    sparse: true,
    index: true
  },
  tokenExpiry: {
    type: Date,
    sparse: true
  },
  position: {
    type: Number,
    required: true
  },
  verifiedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for performance
waitlistSchema.index({ verified: 1, createdAt: -1 });
waitlistSchema.index({ verificationToken: 1, tokenExpiry: 1 });

// Clean up expired tokens (optional background job)
waitlistSchema.statics.cleanupExpiredTokens = async function() {
  return this.updateMany(
    {
      verified: false,
      tokenExpiry: { $lt: new Date() }
    },
    {
      $unset: { 
        verificationToken: 1, 
        tokenExpiry: 1 
      }
    }
  );
};

export default mongoose.model<IWaitlist>('Waitlist', waitlistSchema);