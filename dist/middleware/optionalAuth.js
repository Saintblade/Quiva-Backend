"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = void 0;
const jwt_1 = __importDefault(require("../lib/jwt"));
const optionalAuth = (req, _res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        try {
            const decode = jwt_1.default.verifyToken(token);
            if (decode && decode.id) {
                req._id = decode.id;
                req.roles = decode.roles || [];
            }
            else {
                const err = new Error("Invalid token payload");
                err.statusCode = 403;
                return next(err);
            }
        }
        catch (err) {
            err.statusCode = 401;
            return next(err);
        }
    }
    next();
};
exports.optionalAuth = optionalAuth;
