import express from 'express';
import comicController from '../controllers/comic.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireCreatorRole } from '../middleware/creator.middleware';

const router = express.Router();

// Protected routes - require authentication
router.use(authMiddleware);

// Creator only routes
router.post('/create/script', requireCreatorRole, comicController.createWithScript);
router.post('/create/upload', requireCreatorRole, comicController.createWithUpload);
router.post('/:comicId/script', requireCreatorRole, comicController.saveScript);
router.post('/:comicId/publish', requireCreatorRole, comicController.publishComic);
router.get('/my-comics', requireCreatorRole, comicController.getMyComics);

// Public routes (authenticated users)
router.get('/:comicId', comicController.getComicDetails);

export default router;