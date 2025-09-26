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
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateOTP = exports.generateOTP = void 0;
const otp_service_1 = require("./otp.service");
const generateOTP = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId, email } = req.body;
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const otp = yield (0, otp_service_1.createOTP)(userId, email, code);
        res.status(201).json({ message: "OTP generated", otp: otp.code });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.generateOTP = generateOTP;
const validateOTP = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId, code } = req.body;
        const result = yield (0, otp_service_1.verifyOTP)(userId, code);
        if (!result.valid)
            return res.status(400).json(result);
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.validateOTP = validateOTP;
