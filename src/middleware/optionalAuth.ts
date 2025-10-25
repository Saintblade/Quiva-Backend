import { Response, NextFunction, RequestHandler } from "express";
import JwtService from "../lib/jwt";
import { AuthRequest } from "./auth";

export const optionalAuth: RequestHandler = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];

    try {
      const decode = JwtService.verifyToken(token);

      if (decode && decode.id) {
        req._id = decode.id;
        req.roles = decode.roles || [];
      } else {
        const err = new Error("Invalid token payload");
        (err as any).statusCode = 403;
        return next(err);
      }
    } catch (err) {
      (err as any).statusCode = 401;
      return next(err);
    }
  }

  next();
};
