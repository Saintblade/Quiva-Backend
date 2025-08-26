import express from 'express';
import userController from '../controllers/user.controller';
import authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

// All user routes require authentication
router.use(authMiddleware);

// Onboarding
router.post('/onboarding', userController.completeOnboarding);

// Username check (can be called during onboarding)
router.post('/check-username', userController.checkUsername);

// Profile
router.get('/profile', userController.getProfile);
router.put('/update-profile', userController.updateProfile);

// Avatar
router.post('/update-avatar', userController.uploadAvatar);

export default router;