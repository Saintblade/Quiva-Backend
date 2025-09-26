import { Request, Response } from "express";
import { userService } from "./user.service";
import { ethers } from "ethers";

export const getWalletMessage = async (req: Request, res: Response) => {
  try {
    const { walletAddress } = req.body;
    if (!walletAddress) {
      return res
        .status(400)
        .json({ success: false, message: "Wallet address is required" });
    }

    const { message, user } = await userService.getWalletMessage(walletAddress);
    res.json({ success: true, message, userId: user._id });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyWalletSignature = async (req: Request, res: Response) => {
  try {
    const { walletAddress, message, signature } = req.body;
    if (!walletAddress || !message || !signature) {
      return res.status(400).json({
        success: false,
        message: "Wallet address, message, and signature are required",
      });
    }

    const result = await userService.verifyWalletSignature(
      walletAddress,
      message,
      signature
    );

    res.json({ success: true, ...result });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json(user);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const skip = Number(req.query.skip) || 0;
    const users = await userService.getUsers(limit, skip);
    res.json(users);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.deleteUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
