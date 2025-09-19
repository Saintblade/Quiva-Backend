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

/**
 * @openapi
 * /api/waitlist/join:
 *   post:
 *     summary: Join the waitlist
 *     tags:
 *       - Waitlist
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
 *     responses:
 *       200:
 *         description: Successfully joined the waitlist
 *       429:
 *         description: Too many signup attempts
 */
router.post('/join', waitlistLimiter, waitlistController.joinWaitlist);

/**
 * @openapi
 * /api/waitlist/verify/{token}:
 *   get:
 *     summary: Verify waitlist email with token
 *     tags:
 *       - Waitlist
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Email verified successfully
 *       400:
 *         description: Invalid or expired token
 */
router.get('/verify/:token', waitlistController.verifyEmail);

/**
 * @openapi
 * /api/waitlist/status:
 *   get:
 *     summary: Check waitlist status for the authenticated user
 *     tags:
 *       - Waitlist
 *     parameters:
 *       - in: query
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Waitlist status returned
 *       404:
 *         description: Not found
 */
router.get('/status', waitlistController.checkStatus);

/**
 * @openapi
 * /api/waitlist/stats:
 *   get:
 *     summary: Get waitlist statistics (admin only)
 *     tags:
 *       - Waitlist
 *     responses:
 *       200:
 *         description: Waitlist statistics returned
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/stats', waitlistController.getWaitlistStats);

export default router;