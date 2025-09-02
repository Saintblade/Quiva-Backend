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
const ethers_1 = require("ethers");
const User_model_1 = __importDefault(require("../models/User.model"));
const email_service_1 = __importDefault(require("../services/auth/email.service"));
const jwt_service_1 = __importDefault(require("../services/auth/jwt.service"));
class AuthController {
    // EMAIL AUTHENTICATION
    // Send OTP to email
    sendEmailOTP(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { email } = req.body;
                if (!email) {
                    res.status(400).json({
                        success: false,
                        message: 'Email is required'
                    });
                    return;
                }
                // Send OTP
                yield email_service_1.default.sendOTP(email);
                res.json({
                    success: true,
                    message: 'Verification code sent to your email'
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Verify OTP and login/register
    verifyEmailOTP(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { email, code } = req.body;
                if (!email || !code) {
                    res.status(400).json({
                        success: false,
                        message: 'Email and code are required'
                    });
                    return;
                }
                // Verify OTP
                const result = yield email_service_1.default.verifyOTP(email, code);
                if (!result.success) {
                    res.status(400).json({
                        success: false,
                        message: result.message
                    });
                    return;
                }
                // Find or create user
                let user = yield User_model_1.default.findOne({ email: email.toLowerCase() });
                if (!user) {
                    user = yield User_model_1.default.create({
                        email: email.toLowerCase(),
                        emailVerified: true
                    });
                }
                else {
                    user.emailVerified = true;
                    user.lastLogin = new Date();
                    yield user.save();
                }
                // Generate token
                const token = jwt_service_1.default.generateToken(user._id.toString());
                res.json({
                    success: true,
                    token,
                    user: {
                        id: user._id.toString(),
                        email: user.email,
                        role: user.role,
                        username: user.username
                    },
                    isNewUser: !user.username
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // WALLET AUTHENTICATION
    // Get message to sign
    getWalletMessage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { walletAddress } = req.body;
                if (!walletAddress) {
                    res.status(400).json({
                        success: false,
                        message: 'Wallet address is required'
                    });
                    return;
                }
                // Create a simple message to sign
                const message = `Welcome to Quiva!\n\nSign this message to verify your wallet.\n\nWallet: ${walletAddress}\nNonce: ${Date.now()}`;
                res.json({
                    success: true,
                    message
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Verify wallet signature
    verifyWalletSignature(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { walletAddress, message, signature } = req.body;
                if (!walletAddress || !message || !signature) {
                    res.status(400).json({
                        success: false,
                        message: 'Wallet address, message, and signature are required'
                    });
                    return;
                }
                // Verify signature
                const recoveredAddress = ethers_1.ethers.verifyMessage(message, signature);
                if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
                    res.status(400).json({
                        success: false,
                        message: 'Invalid signature'
                    });
                    return;
                }
                // Find or create user
                let user = yield User_model_1.default.findOne({
                    walletAddress: walletAddress.toLowerCase()
                });
                if (!user) {
                    user = yield User_model_1.default.create({
                        walletAddress: walletAddress.toLowerCase()
                    });
                }
                else {
                    user.lastLogin = new Date();
                    yield user.save();
                }
                // Generate token
                const token = jwt_service_1.default.generateToken(user._id.toString());
                res.json({
                    success: true,
                    token,
                    user: {
                        id: user._id.toString(),
                        walletAddress: user.walletAddress,
                        role: user.role,
                        username: user.username
                    },
                    isNewUser: !user.username
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Get current user
    getCurrentUser(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield User_model_1.default.findById(req.userId);
                if (!user) {
                    res.status(404).json({
                        success: false,
                        message: 'User not found'
                    });
                    return;
                }
                res.json({
                    success: true,
                    user: {
                        id: user._id.toString(),
                        email: user.email,
                        walletAddress: user.walletAddress,
                        role: user.role,
                        username: user.username
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
}
exports.default = new AuthController();
