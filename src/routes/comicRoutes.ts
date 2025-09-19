import express from 'express';
import comicController from '../controllers/comic.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireCreatorRole } from '../middleware/creator.middleware';

const router = express.Router();

// Protected routes - require authentication
router.use(authMiddleware);

/**
 * @openapi
 * /api/comic/create/script:
 *   post:
 *     summary: Create a comic with a script
 *     tags:
 *       - Comic
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               script:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comic created successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post('/create/script', requireCreatorRole, comicController.createWithScript);

/**
 * @openapi
 * /api/comic/create/upload:
 *   post:
 *     summary: Create a comic by uploading files
 *     tags:
 *       - Comic
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Comic created successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post('/create/upload', requireCreatorRole, comicController.createWithUpload);

/**
 * @openapi
 * /api/comic/{comicId}/script:
 *   post:
 *     summary: Save or update a script for a comic
 *     tags:
 *       - Comic
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               script:
 *                 type: string
 *     responses:
 *       200:
 *         description: Script saved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Comic not found
 */
router.post('/:comicId/script', requireCreatorRole, comicController.saveScript);

/**
 * @openapi
 * /api/comic/{comicId}/publish:
 *   post:
 *     summary: Publish a comic
 *     tags:
 *       - Comic
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comic published successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Comic not found
 */
router.post('/:comicId/publish', requireCreatorRole, comicController.publishComic);

/**
 * @openapi
 * /api/comic/my-comics:
 *   get:
 *     summary: Get comics created by the authenticated creator
 *     tags:
 *       - Comic
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of comics
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/my-comics', requireCreatorRole, comicController.getMyComics);

/**
 * @openapi
 * /api/comic/{comicId}:
 *   get:
 *     summary: Get details of a comic
 *     tags:
 *       - Comic
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comic details
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Comic not found
 */
router.get('/:comicId', comicController.getComicDetails);

export default router;