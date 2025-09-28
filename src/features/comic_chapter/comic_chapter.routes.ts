import { Router } from "express";
import { chapterController } from "./comic_chapter.controller";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";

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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ComicChapterCreate'
 *     responses:
 *       201:
 *         description: Chapter created successfully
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
 */

router.get("/", (req, res) => {
  res.send("comic chapter home");
});

router.post("/", auth, verifyRole(Roles.CREATOR), chapterController.create);

router.get("/:id", chapterController.getOne);
router.get("/comic/:comicId", chapterController.getByComic);

router.put("/:id", auth, verifyRole(Roles.CREATOR), chapterController.update);

router.delete(
  "/:id",
  auth,
  verifyRole(Roles.CREATOR),
  chapterController.delete
);

export default router;
