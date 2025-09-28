"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseHandler = ResponseHandler;
exports.ErrorHandler = ErrorHandler;
function ResponseHandler(res, status, message, data = null) {
    res.status(status).json({
        success: status < 400,
        status,
        message,
        data,
    });
}
function ErrorHandler(res, message, statusCode = 500, data = null) {
    console.error(`[${statusCode}] ${message}`);
    return ResponseHandler(res, statusCode, message, data);
}
