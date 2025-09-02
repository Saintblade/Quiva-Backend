// import mongoose, { Schema, Document } from 'mongoose';

// export interface IWaitlist extends Document {
//   email: string;
//   position: number;
//   joinedAt: Date;
//   referralCode: string;
//   referredBy?: string;
//   referralCount: number;
// }

// const waitlistSchema = new Schema<IWaitlist>({
//   email: {
//     type: String,
//     required: true,
//     unique: true,
//     lowercase: true,
//     trim: true,
//     index: true
//   },
//   position: {
//     type: Number,
//     required: true,
//     index: true
//   },
//   joinedAt: {
//     type: Date,
//     default: Date.now
//   },
//   referralCode: {
//     type: String,
//     unique: true,
//     required: false
//   },
//   referredBy: {
//     type: String,
//     sparse: true
//   },
//   referralCount: {
//     type: Number,
//     default: 0
//   }
// });

// // Generate referral code before saving
// waitlistSchema.pre('save', function(next) {
//   if (!this.referralCode) {
//     this.referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
//   }
//   next();
// });

// // Get next position
// waitlistSchema.statics.getNextPosition = async function() {
//   const count = await this.countDocuments();
//   return count + 1;
// };

// // Move user up positions after referral
// waitlistSchema.statics.moveUpPosition = async function(email: string, positions: number = 100) {
//   const user = await this.findOne({ email });
//   if (!user) return;
  
//   const newPosition = Math.max(1, user.position - positions);
  
//   // Move other users down
//   await this.updateMany(
//     { position: { $gte: newPosition, $lt: user.position } },
//     { $inc: { position: 1 } }
//   );
  
//   user.position = newPosition;
//   await user.save();
//   return user;
// };

// export default mongoose.model<IWaitlist>('Waitlist', waitlistSchema);


// src/models/Waitlist.model.ts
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