import mongoose, { Schema } from "mongoose";
import { Roles, IUserDocument, IUserModel, ICreatorProfile } from "./user.type";

const CreatorProfileSchema = new Schema<ICreatorProfile>(
  {
    penName: { type: String },
    genres: { type: [String], default: [] },
    verified: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new Schema<IUserDocument, IUserModel>(
  {
    walletAddress: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
    },
    email: { type: String, unique: true, sparse: true },
    emailVerified: { type: Boolean, default: false },
    username: { type: String, unique: true, sparse: true },
    displayName: { type: String },
    bio: { type: String },
    avatar: { type: String },
    banner: {
      type: String,
      default: "https://avatar.iran.liara.run/username?username=Default+User",
    },

    role: {
      type: [String],
      enum: Object.values(Roles),
      default: [Roles.READER],
    },
    creatorProfile: {
      type: CreatorProfileSchema,
      default: { verified: false },
    },
    onboardingCompleted: { type: Boolean, default: false },
    nonce: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: "lastLogin" } }
);

UserSchema.statics.isUsernameTaken = async function (
  username: string,
  excludeUserId?: string
): Promise<boolean> {
  const query: any = { username };
  if (excludeUserId) query._id = { $ne: excludeUserId };
  const user = await this.findOne(query).lean();
  return !!user;
};

UserSchema.pre("save", function (next) {
  if (!this.banner && this.username) {
    this.banner = `https://avatar.iran.liara.run/username?username=${encodeURIComponent(
      this.username
    )}`;
  }
  next();
});

export const UserModel = mongoose.model<IUserDocument, IUserModel>(
  "User",
  UserSchema
);
