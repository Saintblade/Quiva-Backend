import { NextFunction, Request, RequestHandler, Response } from "express";
import { AuthRequest } from "./auth";
import userRepository from "../features/user/user.repository";

export const verifyRole = (...allowRoles: string[]): RequestHandler => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authReq = req as AuthRequest;
      const userId = authReq._id;

      if (!userId) {
        return res.status(401).json({
          error: "UNAUTHORIZED",
          message: "No user ID found in request. Please login again.",
        });
      }

      const user = await userRepository.findById(userId);
      if (!user) {
        return res.status(401).json({
          error: "USER_NOT_FOUND",
          message: "User account does not exist or has been removed.",
        });
      }

      const userRoles = user.role || [];
      const hasPermission = userRoles.some((r) => allowRoles.includes(r));

      if (!hasPermission) {
        return res.status(403).json({
          error: "FORBIDDEN",
          message: `Access denied. Required role(s): [${allowRoles.join(
            ", "
          )}]. Your role(s): [${userRoles.join(", ") || "none"}].`,
        });
      }

      next();
    } catch (err) {
      console.error("verifyRole error:", err);
      return res.status(500).json({
        error: "SERVER_ERROR",
        message: "An error occurred while verifying user role.",
      });
    }
  };
};
