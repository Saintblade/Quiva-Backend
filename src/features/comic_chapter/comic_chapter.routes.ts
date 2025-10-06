import { Router } from "express";
import { chapterController } from "./comic_chapter.controller";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";
import MulterService from "../../lib/multer";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: ComicChapters
 *   description: Manage comic chapters
 */

/**
 * @swagger
 * /api/comic_chapter:
 *   post:
 *     summary: Create a new comic chapter
 *     tags: [ComicChapters]
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - comicId
 *               - chapterNumber
 *               - title
 *               - pages
 *             properties:
 *               comicId:
 *                 type: string
 *                 description: ID of the comic this chapter belongs to
 *               chapterNumber:
 *                 type: integer
 *                 description: Order of the chapter
 *               title:
 *                 type: string
 *                 description: Title of the chapter
 *               pages:
 *                 type: array
 *                 description: Metadata for each page
 *                 items:
 *                   type: object
 *                   required:
 *                     - pageNumber
 *                     - contentType
 *                   properties:
 *                     pageNumber:
 *                       type: integer
 *                     contentType:
 *                       type: string
 *                       enum: [image, text]
 *                     textContent:
 *                       type: string
 *                     designTemplate:
 *                       type: string
 *               imageFile:
 *                 type: array
 *                 description: Upload images for pages (order must match `pages` array)
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Chapter created successfully
 *       400:
 *         description: Bad request
 *
 * /api/comic_chapter/all:
 *   get:
 *     summary: Get all comic chapters
 *     tags: [ComicChapters]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: List of all comic chapters
 *
 * /api/comic_chapter/comic/{comicId}:
 *   get:
 *     summary: Get all chapters by comic ID
 *     tags: [ComicChapters]
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of chapters for the comic
 *
 * /api/comic_chapter/{id}:
 *   get:
 *     summary: Get a single comic chapter by ID
 *     tags: [ComicChapters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Chapter found
 *       404:
 *         description: Chapter not found
 *
 *   put:
 *     summary: Update a comic chapter
 *     tags: [ComicChapters]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ComicChapterUpdate'
 *     responses:
 *       200:
 *         description: Chapter updated successfully
 *
 *   delete:
 *     summary: Delete a comic chapter
 *     tags: [ComicChapters]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Chapter deleted successfully
 *
 * components:
 *   schemas:
 *     ComicChapterCreate:
 *       type: object
 *       required:
 *         - comicId
 *         - chapterNumber
 *         - title
 *       properties:
 *         comicId:
 *           type: string
 *           description: The ID of the comic this chapter belongs to
 *         chapterNumber:
 *           type: integer
 *           description: The order of the chapter
 *         title:
 *           type: string
 *           description: The title of the chapter
 *
 *     ComicChapterUpdate:
 *       type: object
 *       properties:
 *         chapterNumber:
 *           type: integer
 *         title:
 *           type: string
 */

router.get("/", (req, res) => {
  res.send("comic chapter home");
});

router.get("/all", chapterController.getAll);
router.get("/comic/:comicId", chapterController.getByComic);
router.get("/:id", chapterController.getOne);

router.post(
  "/",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadMultiple("imageFile", 20),
  chapterController.create
);

router.put("/:id", auth, verifyRole(Roles.CREATOR), chapterController.update);
router.delete(
  "/:id",
  auth,
  verifyRole(Roles.CREATOR),
  chapterController.delete
);

export default router;
