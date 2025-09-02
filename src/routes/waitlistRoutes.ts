import express from 'express';
import waitlistController from '../controllers/waitlist.controller';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Rate limiter for waitlist signup (prevent spam)
const waitlistLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 requests per hour per IP
  message: 'Too many signup attempts. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes
router.post('/join', waitlistLimiter, waitlistController.joinWaitlist);
router.get('/verify/:token', waitlistController.verifyEmail);
router.get('/status', waitlistController.checkStatus);

// Admin route (you might want to add admin authentication middleware here)
router.get('/stats', waitlistController.getWaitlistStats);

//

export default router;