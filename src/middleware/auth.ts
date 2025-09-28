import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import JwtService from "../lib/jwt";

export interface AuthRequest extends Request {
  _id?: string;
  roles?: string[];
}

export const auth: RequestHandler = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // Throw instead of responding
      const err = new Error("Access denied, no token provided!");
      (err as any).statusCode = 401;
      throw err;
    }

    const token = authHeader.split(" ")[1];
    const decode = JwtService.verifyToken(token);

    if (!decode || !decode.id || !decode.roles) {
      const err = new Error("Invalid token structure");
      (err as any).statusCode = 403;
      throw err;
    }

    req._id = decode.id;
    req.roles = decode.roles;

    next();
  } catch (error) {
    next(error); // pass to global handler
  }
};
