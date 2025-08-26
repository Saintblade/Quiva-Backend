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

// Email authentication routes
router.post('/email/send-otp', authLimiter, authController.sendEmailOTP);
router.post('/email/verify-otp', authLimiter, authController.verifyEmailOTP);

// Wallet authentication routes
router.post('/wallet/message', authController.getWalletMessage);
router.post('/wallet/verify', authLimiter, authController.verifyWalletSignature);

// Protected route - Get current user
router.get('/me', authMiddleware, authController.getCurrentUser);

export default router;