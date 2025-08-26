

// import mongoose, { Schema, Document } from 'mongoose';
// import { IUser } from '../types';

// export interface IUserDocument extends IUser, Document {
//   _id: mongoose.Types.ObjectId; 
// }

// const userSchema = new Schema<IUserDocument>({
//   // For email authentication
//   email: {
//     type: String,
//     lowercase: true,
//     trim: true,
//     sparse: true,
//     index: true
//   },
//   emailVerified: {
//     type: Boolean,
//     default: false
//   },
  
//   // For wallet authentication
//   walletAddress: {
//     type: String,
//     lowercase: true,
//     sparse: true,
//     index: true
//   },
  
//   // User profile
//   username: {
//     type: String,
//     unique: true,
//     sparse: true
//   },
//   role: {
//     type: String,
//     enum: ['reader', 'creator'],
//     default: 'reader'
//   },
  
//   // Timestamps
//   createdAt: {
//     type: Date,
//     default: Date.now
//   },
//   lastLogin: {
//     type: Date,
//     default: Date.now
//   }
// });

// export default mongoose.model<IUserDocument>('User', userSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';
import { IUser, IUserModel } from '../types';

export interface IUserDocument extends IUser, Document {
  _id: mongoose.Types.ObjectId;
}

const userSchema = new Schema<IUserDocument>({
  // Authentication fields
  email: {
    type: String,
    lowercase: true,
    trim: true,
    sparse: true,
    index: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  walletAddress: {
    type: String,
    lowercase: true,
    sparse: true,
    index: true
  },
  
  // Profile fields
  username: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  displayName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  bio: {
    type: String,
    maxlength: 500
  },
  avatar: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['reader', 'creator'],
    default: 'reader'
  },
  
  // Creator specific fields
  creatorProfile: {
    penName: String,
    genres: [String],
    verified: {
      type: Boolean,
      default: false
    }
  },
  
  // Onboarding status
  onboardingCompleted: {
    type: Boolean,
    default: false
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
});

// Check if username is taken
userSchema.statics.isUsernameTaken = async function(username: string, excludeUserId?: string) {
  const user = await this.findOne({ 
    username: username.toLowerCase(),
    _id: { $ne: excludeUserId }
  });
  return !!user;
};

const User: IUserModel = mongoose.model<IUserDocument, IUserModel>('User', userSchema);
export default User;