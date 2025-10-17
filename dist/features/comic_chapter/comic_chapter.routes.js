"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comic_chapter_controller_1 = require("./comic_chapter.controller");
const auth_1 = require("../../middleware/auth");
const verifyRole_1 = require("../../middleware/verifyRole");
const user_type_1 = require("../user/user.type");
const multer_1 = __importDefault(require("../../lib/multer"));
const router = (0, express_1.Router)();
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
router.get("/all", comic_chapter_controller_1.chapterController.getAll);
router.get("/comic/:comicId", comic_chapter_controller_1.chapterController.getByComic);
router.get("/:id", comic_chapter_controller_1.chapterController.getOne);
router.post("/", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadMultiple("imageFile", 20), comic_chapter_controller_1.chapterController.create);
router.put("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_chapter_controller_1.chapterController.update);
router.delete("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_chapter_controller_1.chapterController.delete);
exports.default = router;
