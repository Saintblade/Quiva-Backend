// // src/types/index.ts

// import { Request } from 'express';
// import { Types } from 'mongoose';

// // User types - Remove _id from base interface
// export interface IUser {
//   email?: string;
//   emailVerified: boolean;
//   walletAddress?: string;
//   username?: string;
//   role: 'reader' | 'creator';
//   createdAt: Date;
//   lastLogin: Date;
// }

// // OTP types - Remove _id from base interface
// export interface IOTP {
//   email: string;
//   code: string;
//   createdAt: Date;
// }

// // Rest of your types remain the same...
// export interface AuthRequest extends Request {
//   userId?: string;
// }

// export interface JWTPayload {
//   userId: string;
// }

// export interface SendOTPRequest {
//   email: string;
// }

// export interface VerifyOTPRequest {
//   email: string;
//   code: string;
// }

// export interface WalletMessageRequest {
//   walletAddress: string;
// }

// export interface WalletVerifyRequest {
//   walletAddress: string;
//   message: string;
//   signature: string;
// }

// export interface AuthResponse {
//   success: boolean;
//   message?: string;
//   token?: string;
//   user?: {
//     id: string;
//     email?: string;
//     walletAddress?: string;
//     role: string;
//     username?: string;
//   };
//   isNewUser?: boolean;
// }




import { Request } from 'express';
import { Types, Model } from 'mongoose';

// User types - Remove _id from base interface
export interface IUser {
  email?: string;
  emailVerified: boolean;
  walletAddress?: string;
  username?: string;
  role: 'reader' | 'creator';
  createdAt: Date;
  lastLogin: Date;
}

// OTP types - Remove _id from base interface
export interface IOTP {
  email: string;
  code: string;
  createdAt: Date;
}

// Rest of your types remain the same...
export interface AuthRequest extends Request {
  userId?: string;
}

export interface JWTPayload {
  userId: string;
}

export interface SendOTPRequest {
  email: string;
}

export interface VerifyOTPRequest {
  email: string;
  code: string;
}

export interface WalletMessageRequest {
  walletAddress: string;
}

export interface WalletVerifyRequest {
  walletAddress: string;
  message: string;
  signature: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: {
    id: string;
    email?: string;
    walletAddress?: string;
    role: string;
    username?: string;
  };
  isNewUser?: boolean;
}

// Onboarding types
export interface OnboardingRequest {
  username: string;
  displayName?: string;
  bio?: string;
  role: 'reader' | 'creator';
  // For creators
  penName?: string;
  genres?: string[];
}

export interface ProfileUpdateRequest {
  displayName?: string;
  bio?: string;
  penName?: string;
  genres?: string[];
}

export interface CheckUsernameRequest {
  username: string;
}

export interface ProfileResponse {
  success: boolean;
  message?: string;
  user?: {
    id: string;
    email?: string;
    walletAddress?: string;
    username: string;
    displayName?: string;
    bio?: string;
    avatar?: string;
    role: string;
    creatorProfile?: {
      penName?: string;
      genres?: string[];
      verified: boolean;
    };
    onboardingCompleted: boolean;
  };
}

// Update IUser interface
export interface IUser {
  email?: string;
  emailVerified: boolean;
  walletAddress?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  role: 'reader' | 'creator';
  creatorProfile?: {
    penName?: string;
    genres?: string[];
    verified: boolean;
  };
  onboardingCompleted: boolean;
  createdAt: Date;
  lastLogin: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
}

export interface IUserModel extends Model<IUserDocument> {
  isUsernameTaken(username: string, excludeUserId?: string): Promise<boolean>;
}