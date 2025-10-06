"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
const errorMiddleware = (err, _req, res, _next) => {
    console.error("Error:", err);
    let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    let message = err.message || "Something went wrong!";
    if (err instanceof jsonwebtoken_1.TokenExpiredError) {
        statusCode = 401;
        message = "Token expired";
    }
    else if (err instanceof jsonwebtoken_1.JsonWebTokenError) {
        statusCode = 401;
        message = "Invalid token";
    }
    res.status(statusCode).json({
        success: false,
        message,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
};
exports.errorMiddleware = errorMiddleware;
