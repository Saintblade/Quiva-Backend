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
exports.verifyOTP = exports.createOTP = void 0;
const otp_repository_1 = __importDefault(require("./otp.repository"));
const mongoose_1 = require("mongoose");
const createOTP = (userId_1, email_1, code_1, ...args_1) => __awaiter(void 0, [userId_1, email_1, code_1, ...args_1], void 0, function* (userId, email, code, ttlMinutes = 5) {
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
    const otp = {
        userId: new mongoose_1.Types.ObjectId(userId),
        email,
        code,
        expiresAt,
    };
    return otp_repository_1.default.create(otp);
});
exports.createOTP = createOTP;
const verifyOTP = (userId, code) => __awaiter(void 0, void 0, void 0, function* () {
    const otp = yield otp_repository_1.default.findByEntity({
        userId: new mongoose_1.Types.ObjectId(userId),
        code,
    });
    if (!otp)
        return { valid: false, message: "Invalid or expired OTP" };
    if (otp.expiresAt < new Date()) {
        yield otp_repository_1.default.deleteById(otp._id.toString());
        return { valid: false, message: "OTP expired" };
    }
    yield otp_repository_1.default.deleteById(otp._id.toString());
    return { valid: true, message: "OTP verified" };
});
exports.verifyOTP = verifyOTP;
