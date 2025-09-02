"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_controller_1 = __importDefault(require("../controllers/auth.controller"));
const auth_middleware_1 = __importDefault(require("../middleware/auth.middleware"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const router = express_1.default.Router();
// Rate limiter for auth endpoints
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window
    message: 'Too many attempts, please try again later'
});
// Email authentication routes
router.post('/email/send-otp', authLimiter, auth_controller_1.default.sendEmailOTP);
router.post('/email/verify-otp', authLimiter, auth_controller_1.default.verifyEmailOTP);
// Wallet authentication routes
router.post('/wallet/message', auth_controller_1.default.getWalletMessage);
router.post('/wallet/verify', authLimiter, auth_controller_1.default.verifyWalletSignature);
// Protected route - Get current user
router.get('/me', auth_middleware_1.default, auth_controller_1.default.getCurrentUser);
exports.default = router;
