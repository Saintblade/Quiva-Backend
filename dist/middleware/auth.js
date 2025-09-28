"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
const jwt_1 = __importDefault(require("../lib/jwt"));
const auth = (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            // Throw instead of responding
            const err = new Error("Access denied, no token provided!");
            err.statusCode = 401;
            throw err;
        }
        const token = authHeader.split(" ")[1];
        const decode = jwt_1.default.verifyToken(token);
        if (!decode || !decode.id || !decode.roles) {
            const err = new Error("Invalid token structure");
            err.statusCode = 403;
            throw err;
        }
        req._id = decode.id;
        req.roles = decode.roles;
        next();
    }
    catch (error) {
        next(error); // pass to global handler
    }
};
exports.auth = auth;
