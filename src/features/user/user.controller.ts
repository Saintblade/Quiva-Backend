import { Request, Response } from "express";
import { userService } from "./user.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import JwtService from "../../lib/jwt";
import CloudinaryService from "../../lib/claudinary";

export const getWalletMessage = async (req: Request, res: Response) => {
  try {
    const { walletAddress } = req.body;
    if (!walletAddress) {
      return ErrorHandler(res, "Wallet address is required", 400);
    }
    const user = await userService.verifyWallet(walletAddress);
    const accessToken = JwtService.generateAccessToken({
      id: user.id,
      roles: user.role,
    });
    const refreshToken = JwtService.generateRefreshToken({
      id: user.id,
      roles: user.role,
    });

    return ResponseHandler(res, 200, "Wallet verified successfully", {
      accessToken,
      refreshToken,
      user,
    });
  } catch (error: any) {
    return ErrorHandler(res, (error as Error).message, 500);
  }
};

export const verifyWalletSignature = async (req: Request, res: Response) => {
  try {
    const { walletAddress } = req.body;

    if (!walletAddress) {
      return ErrorHandler(
        res,
        "walletAddress, message, and signature are required",
        400
      );
    }

    const user = await userService.verifyWallet(
      walletAddress
      
    );
    const accessToken = JwtService.generateAccessToken({
      id: user.id,
      roles: user.role,
    });
    const refreshToken = JwtService.generateRefreshToken({
      id: user.id,
      roles: user.role,
    });

    return ResponseHandler(res, 200, "Wallet verified successfully", {
      accessToken,
      refreshToken,
      user,
    });
  } catch (error) {
    return ErrorHandler(res, (error as Error).message, 400);
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.createUser(req.body);
    return ResponseHandler(res, 200, "User Created Succes", {
      user,
    });
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return ResponseHandler(res, 200, "User Details", {
      user,
    });
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const skip = Number(req.query.skip) || 0;
    const users = await userService.getUsers(limit, skip);
    return ResponseHandler(res, 200, "User Details", {
      users,
    });
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    if (!user) return res.status(404).json({ message: "User not found" });
    return ResponseHandler(res, 200, "User Update successfull", {
      user,
    });
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await userService.deleteUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return ResponseHandler(res, 204, "User deleted successfully");
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const becomeCreator = async (req: Request, res: Response) => {
  try {
    const user = await userService.becomeCreator({
      userId: req.params.id,
      ...req.body,
    });
    return ResponseHandler(res, 200, "User deleted successfully", user);
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const { displayName, bio } = req.body;
    let avatarUrl: string | undefined;
    let bannerUrl: string | undefined;

    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files) {
        if (file.fieldname === "avatar") {
          avatarUrl = (await CloudinaryService.uploadSingleImage(file.path))
            .secure_url;
        }
        if (file.fieldname === "banner") {
          bannerUrl = (await CloudinaryService.uploadSingleImage(file.path))
            .secure_url;
        }
      }
    }

    const updatedUser = await userService.updateProfile(userId, {
      displayName,
      bio,
      avatar: avatarUrl,
      banner: bannerUrl,
    });
    return ResponseHandler(
      res,
      200,
      "User Profile Udate Successfull",
      updatedUser
    );
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const updateEmail = async (req: Request, res: Response) => {
  try {
    const user = await userService.updateEmail(req.params.id, req.body.email);
    return ResponseHandler(res, 200, "User Email Udate Successfull", user);
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const updateUsername = async (req: Request, res: Response) => {
  try {
    const user = await userService.updateUsername(
      req.params.id,
      req.body.username
    );
    return ResponseHandler(res, 200, "UserName Udate Successfull", user);
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    if (!token) {
      return ErrorHandler(res, "REFRESH_TOKEN_REQUIRED", 400);
    }
    console.log({ token });
    const decoded = JwtService.verifyToken(token);

    const user = await userService.getUserById(decoded.id);
    if (!user) {
      return ErrorHandler(res, "INVALID_USER", 401);
    }
    const accessToken = JwtService.generateAccessToken({
      id: user.id,
      roles: user.role,
    });
    const refreshToken = JwtService.generateRefreshToken({
      id: user.id,
      roles: user.role,
    });

    return ResponseHandler(res, 200, "New Refresh token sent", {
      accessToken,
      refreshToken,
      user,
    });
  } catch (error: any) {
    ErrorHandler(res, error.message, 400);
  }
};
