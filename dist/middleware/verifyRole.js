"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyRole = void 0;
const user_repository_1 = __importDefault(require("../features/user/user.repository"));
const verifyRole = (...allowRoles) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const authReq = req;
            const userId = authReq._id;
            if (!userId) {
                return res.status(401).json({
                    error: "UNAUTHORIZED",
                    message: "No user ID found in request. Please login again.",
                });
            }
            const user = yield user_repository_1.default.findById(userId);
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
                    message: `Access denied. Required role(s): [${allowRoles.join(", ")}]. Your role(s): [${userRoles.join(", ") || "none"}].`,
                });
            }
            next();
        }
        catch (err) {
            console.error("verifyRole error:", err);
            return res.status(500).json({
                error: "SERVER_ERROR",
                message: "An error occurred while verifying user role.",
            });
        }
    });
};
exports.verifyRole = verifyRole;
