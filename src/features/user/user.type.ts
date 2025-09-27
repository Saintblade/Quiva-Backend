import { Types, Model, Document } from "mongoose";

export enum Roles {
  READER = "reader",
  CREATOR = "creator",
  ADMIN = "admin",
  SUPERADMIN = "superadmin",
}

export type ICreatorProfile = {
  penName: string;
  genres: string[];
  verified: boolean;
};

export interface IUser {
  email?: string;
  emailVerified: boolean;
  walletAddress?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  nonce?: string;
  avatar?: string;
  banner?: string;
  role: Roles[];
  creatorProfile?: ICreatorProfile;
  onboardingCompleted: boolean;
  createdAt?: Date;
  lastLogin?: Date;
}

export interface IUserDocument extends IUser, Document<Types.ObjectId> {
  _id: Types.ObjectId;
}

export interface IUserModel extends Model<IUserDocument> {
  isUsernameTaken(username: string, excludeUserId?: string): Promise<boolean>;
}

export type TUserID = IUserDocument["_id"];

export type TUserRead = Omit<IUser, "emailVerified" | "onboardingCompleted"> & {
  id: string;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  createdAt?: Date;
  lastLogin?: Date;
};

export type TUserCreate = Pick<
  IUser,
  | "email"
  | "walletAddress"
  | "username"
  | "displayName"
  | "bio"
  | "avatar"
  | "role"
  | "creatorProfile"
> & {
  emailVerified?: boolean;
  onboardingCompleted?: boolean;
};

export type TUserUpdate = Partial<TUserCreate>;

export const hasRole = (user: IUser, role: Roles): boolean =>
  user.role.includes(role);

export interface BecomeCreatorInput {
  userId: string;
  penName?: string;
  genres?: string[];
}
