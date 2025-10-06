"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comic_page_controller_1 = require("./comic_page.controller");
const multer_1 = __importDefault(require("../../lib/multer"));
const auth_1 = require("../../middleware/auth");
const verifyRole_1 = require("../../middleware/verifyRole");
const user_type_1 = require("../user/user.type");
const router = (0, express_1.Router)();
/**
 * @swagger
 * tags:
 *   name: ComicPages
 *   description: Manage comic pages
 */
/**
 * @swagger
 * tags:
 *   name: ComicPages
 *   description: Manage comic pages
 */
/**
 * @swagger
 * /api/comic_page:
 *   post:
 *     summary: Create a new comic page
 *     tags: [ComicPages]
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
 *               - chapterId
 *               - pageNumber
 *               - contentType
 *             properties:
 *               comicId:
 *                 type: string
 *                 description: The ID of the comic this page belongs to
 *               chapterId:
 *                 type: string
 *                 description: The ID of the chapter this page belongs to
 *               pageNumber:
 *                 type: integer
 *                 description: Page number in the chapter
 *               contentType:
 *                 type: string
 *                 enum: [image, text]
 *               imageFile:
 *                 type: string
 *                 format: binary
 *                 description: Upload an image if contentType is 'image'
 *               textContent:
 *                 type: string
 *                 description: Text content if contentType is 'text'
 *               designTemplate:
 *                 type: string
 *                 description: Optional design template
 *     responses:
 *       201:
 *         description: Page created successfully
 */
/**
 * @swagger
 * /api/comic_page/upload/{chapterId}:
 *   post:
 *     summary: Upload multiple pages (images) to a chapter
 *     tags: [ComicPages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chapterId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the chapter to upload pages to
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               imageFile:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Upload multiple images for pages
 *     responses:
 *       201:
 *         description: Pages uploaded successfully
 */
/**
 * @swagger
 * /api/comic_page/{id}:
 *   get:
 *     summary: Get a single page by ID
 *     tags: [ComicPages]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Page found
 *
 *   put:
 *     summary: Update a comic page
 *     tags: [ComicPages]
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
 *             $ref: '#/components/schemas/ComicPageUpdate'
 *     responses:
 *       200:
 *         description: Page updated successfully
 *
 *   delete:
 *     summary: Delete a page
 *     tags: [ComicPages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Page deleted successfully
 *
 * /api/comic_page/chapter/{chapterId}:
 *   get:
 *     summary: Get all pages in a chapter
 *     tags: [ComicPages]
 *     parameters:
 *       - in: path
 *         name: chapterId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of pages for the chapter
 */
router.get("/", (req, res) => {
    res.send("comic page home");
});
router.post("/", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadSingle("imageFile"), comic_page_controller_1.pageController.create);
router.post("/upload/:chapterId", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadMultiple("imageFile", 20), comic_page_controller_1.pageController.upload);
router.get("/chapter/:chapterId", comic_page_controller_1.pageController.getByChapter);
router.get("/:id", comic_page_controller_1.pageController.getOne);
router.put("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_page_controller_1.pageController.update);
router.delete("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_page_controller_1.pageController.delete);
exports.default = router;
