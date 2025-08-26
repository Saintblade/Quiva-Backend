import express from 'express';
import creatorController from '../controllers/creator.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireCreatorRole } from '../middleware/creator.middleware';

const router = express.Router();

// All creator routes require authentication
router.use(authMiddleware);

// Check eligibility to become creator
router.get('/eligibility', creatorController.checkCreatorEligibility);

// Become a creator (upgrade from reader)
router.post('/become-creator', creatorController.becomeCreator);

// Creator-only routes (require creator role)
router.get('/dashboard', requireCreatorRole, creatorController.getDashboard);
router.put('/profile', requireCreatorRole, creatorController.updateCreatorProfile);

export default router;