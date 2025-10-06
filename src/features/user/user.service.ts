import { ethers } from "ethers";
import { createOTP, verifyOTP } from "../otp/otp.service";
import userRepository from "./user.repository";
import { BecomeCreatorInput, IUser, Roles } from "./user.type";
import jwtService from "../../services/auth/jwt.service";

class UserService {
  async createUser(data: IUser) {
    const usernameTaken = data.username
      ? await userRepository.isUsernameTaken(data.username)
      : false;

    if (usernameTaken) {
      throw new Error("Username already taken");
    }

    return userRepository.create(data);
  }

  async getOrCreateUserByWallet(walletAddress: string) {
    const normalizedAddress = walletAddress.toLowerCase();

    let user = await userRepository.findByEntity({
      walletAddress: normalizedAddress,
    });

    if (!user) {
      user = await userRepository.create({
        walletAddress: normalizedAddress,
        onboardingCompleted: true,
      });
    }

    return user;
  }
  async getWalletMessage(walletAddress: string) {
    const normalizedAddress = walletAddress.toLowerCase();
    const nonce = Math.floor(Math.random() * 1000000).toString();

    let user = await userRepository.findByEntity({
      walletAddress: normalizedAddress,
    });

    if (!user) {
      user = await userRepository.create({
        walletAddress: normalizedAddress,
        nonce,
      });
    } else {
      user.nonce = nonce;
      await user.save();
    }

    const message = `Welcome to Quiva!\n\nSign this message to verify your wallet.\n\nWallet: ${normalizedAddress}\nNonce: ${nonce}`;

    return { message, user };
  }

  async verifyWallet(walletAddress: string) {
    const normalizedAddress = walletAddress.toLowerCase();

    const user = await userRepository.findByEntity({
      walletAddress: normalizedAddress,
    });
    if (!user) throw new Error("User not found. Request message first.");

    // const recoveredAddress = ethers.verifyMessage(message, signature);
    // if (recoveredAddress.toLowerCase() !== normalizedAddress) {
    //   throw new Error("Invalid signature");
    // }
    user.nonce = undefined;
    user.onboardingCompleted = true;
    user.lastLogin = new Date();
    await user.save();

    return user;
  }
  async getUserById(id: string) {
    return userRepository.findById(id);
  }

  async getUsers(limit = 20, skip = 0) {
    return userRepository.getAll(undefined, {}, undefined, limit, skip);
  }

  async becomeCreator(input: BecomeCreatorInput) {
    const { userId, penName, genres } = input;
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (!user.role.includes(Roles.CREATOR)) {
      user.role.push(Roles.CREATOR);
    }

    user.creatorProfile = {
      ...user.creatorProfile,
      penName: penName || user.creatorProfile!.penName,
      genres: genres || user.creatorProfile!.genres,
      verified: user.creatorProfile!.verified || false,
    };
    user.save();
    return user;
  }
  async updateProfile(id: string, data: Partial<IUser>) {
    const { displayName, bio, avatar, banner } = data;

    const user = await userRepository.findById(id);
    if (!user) throw new Error("User not found");

    if (displayName !== undefined) user.displayName = displayName;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;
    if (banner !== undefined) user.banner = banner;

    await user.save();
    return user;
  }

  async updateEmail(id: string, email: string) {
    const existing = await userRepository.findByEntity({ email });
    if (existing && existing._id.toString() !== id) {
      throw new Error("Email already taken");
    }

    const user = await userRepository.updateById(id, {
      email,
      emailVerified: false,
    } as any);

    if (!user) throw new Error("User not found");
    return user;
  }

  async updateUsername(id: string, username: string) {
    const isTaken = await userRepository.isUsernameTaken(username, id);
    if (isTaken) throw new Error("Username already taken");

    const user = await userRepository.updateById(id, { username } as any);
    if (!user) throw new Error("User not found");

    return user;
  }
  async addRole(userId: string, role: Roles) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    if (!user.role.includes(role)) {
      user.role.push(role);
      await user.save();
    }

    return user;
  }
  async removeRole(userId: string, role: Roles) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    if (user.role.includes(role)) {
      user.role = user.role.filter((r) => r !== role);
      await user.save();
    }

    return user;
  }

  async updateUser(id: string, data: Partial<IUser>) {
    if (data.email) {
      const existing = await userRepository.findByEntity({ email: data.email });
      if (existing && existing._id.toString() !== id) {
        throw new Error("Email already taken");
      }
    }
    return userRepository.updateById(id, data as any);
  }

  async deleteUser(id: string) {
    return userRepository.deleteById(id);
  }

  async requestOTPForUser(userId: string, email?: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    return createOTP(userId, email || "", code);
  }

  async verifyUserOTP(userId: string, code: string) {
    return verifyOTP(userId, code);
  }
}

export const userService = new UserService();
