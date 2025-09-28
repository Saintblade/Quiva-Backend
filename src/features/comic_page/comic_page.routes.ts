import { Router } from "express";
import { pageController } from "./comic_page.controller";
import MulterService from "../../lib/multer";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";

const router = Router();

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
 *     summary: Create a new page
 *     tags: [ComicPages]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ComicPageCreate'
 *     responses:
 *       201:
 *         description: Page created successfully
 *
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
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               pages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Pages uploaded successfully
 *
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

router.post("/", pageController.create);

router.post(
  "/upload/:chapterId",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadMultiple("pages", 20),
  pageController.upload
);

router.get("/:id", pageController.getOne);

router.get("/chapter/:chapterId", pageController.getByChapter);

router.put("/:id", auth, verifyRole(Roles.CREATOR), pageController.update);


router.delete("/:id", auth, verifyRole(Roles.CREATOR), pageController.delete);

export default router;
