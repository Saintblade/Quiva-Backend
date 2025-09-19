import express from 'express';
import creatorController from '../controllers/creator.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireCreatorRole } from '../middleware/creator.middleware';

const router = express.Router();

// All creator routes require authentication
router.use(authMiddleware);

/**
 * @openapi
 * /api/creator/eligibility:
 *   get:
 *     summary: Check if the authenticated user is eligible to become a creator
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Eligibility status
 *       401:
 *         description: Unauthorized
 */
router.get('/eligibility', creatorController.checkCreatorEligibility);

/**
 * @openapi
 * /api/creator/become-creator:
 *   post:
 *     summary: Upgrade the authenticated user to a creator
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User upgraded to creator
 *       400:
 *         description: Not eligible
 *       401:
 *         description: Unauthorized
 */
router.post('/become-creator', creatorController.becomeCreator);

/**
 * @openapi
 * /api/creator/dashboard:
 *   get:
 *     summary: Get dashboard data for the authenticated creator
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/dashboard', requireCreatorRole, creatorController.getDashboard);

/**
 * @openapi
 * /api/creator/profile:
 *   put:
 *     summary: Update the creator's profile
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayName:
 *                 type: string
 *               bio:
 *                 type: string
 *               avatarUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.put('/profile', requireCreatorRole, creatorController.updateCreatorProfile);

export default router;