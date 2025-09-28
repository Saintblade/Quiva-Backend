import express from 'express';
import authController from '../controllers/auth.controller';
import authMiddleware from '../middleware/auth.middleware';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Rate limiter for auth endpoints
const authLimiter = rateLimit({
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
router.post('/email/send-otp', authLimiter, authController.sendEmailOTP);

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
router.post('/email/verify-otp', authLimiter, authController.verifyEmailOTP);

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
router.post('/wallet/message', authController.getWalletMessage);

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
router.post('/wallet/verify', authLimiter, authController.verifyWalletSignature);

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
router.get('/me', authMiddleware, authController.getCurrentUser);

export default router;