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
/**
 * @openapi
 * /api/auth/email/send-otp:
 *   post:
 *     summary: Send OTP to user's email
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *
 *
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       429:
 *         description: Too many attempts
 */
router.post('/email/send-otp', authLimiter, auth_controller_1.default.sendEmailOTP);
/**
 * @openapi
 * /api/auth/email/verify-otp:
 *   post:
 *     summary: Verify OTP sent to user's email
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid OTP
 *       429:
 *         description: Too many attempts
 */
router.post('/email/verify-otp', authLimiter, auth_controller_1.default.verifyEmailOTP);
/**
 * @openapi
 * /api/auth/wallet/message:
 *   post:
 *     summary: Get wallet authentication message
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               walletAddress:
 *                 type: string
 *                 example: "0x123..."
 *     responses:
 *       200:
 *         description: Message generated successfully
 */
router.post('/wallet/message', auth_controller_1.default.getWalletMessage);
/**
 * @openapi
 * /api/auth/wallet/verify:
 *   post:
 *     summary: Verify wallet signature
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               walletAddress:
 *                 type: string
 *                 example: "0x123..."
 *               signature:
 *                 type: string
 *                 example: "0xabc..."
 *     responses:
 *       200:
 *         description: Wallet verified successfully
 *       400:
 *         description: Invalid signature
 *       429:
 *         description: Too many attempts
 */
router.post('/wallet/verify', authLimiter, auth_controller_1.default.verifyWalletSignature);
/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Get current authenticated user
 *     tags:
 *       - Auth
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user data
 *       401:
 *         description: Unauthorized
 */
router.get('/me', auth_middleware_1.default, auth_controller_1.default.getCurrentUser);
exports.default = router;
