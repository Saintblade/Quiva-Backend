import { Router } from "express";
import { comicController } from "./comic.controller";
import MulterService from "../../lib/multer";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Comics
 *   description: API endpoints for managing comics
 */

/**
 * @swagger
 * /api/comics:
 *   post:
 *     summary: Create a comic (basic)
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - genre
 *             properties:
 *               title:
 *                 type: string
 *                 example: "My Comic"
 *               description:
 *                 type: string
 *                 example: "A short description of my comic"
 *               genre:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Action", "Drama"]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["funny", "adventure"]
 *               coverImage:
 *                 type: string
 *                 format: binary
 *                 description: Cover image file
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: draft
 *               publishType:
 *                 type: string
 *                 enum: [free, paid]
 *                 example: free
 *               price:
 *                 type: number
 *                 example: 5.99
 *               nftDetails:
 *                 type: object
 *                 properties:
 *                   mintStatus:
 *                     type: string
 *                     enum: [pending, minted]
 *                     example: pending
 *                   tokenId:
 *                     type: string
 *                     example: "12345"
 *                   contractAddress:
 *                     type: string
 *                     example: "0xABCDEF123456"
 *                   maxSupply:
 *                     type: number
 *                     example: 100
 *                   currentSupply:
 *                     type: number
 *                     example: 0
 *                   royaltyPercentage:
 *                     type: number
 *                     example: 10
 *     responses:
 *       201:
 *         description: Comic created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 comic:
 *                   $ref: '#/components/schemas/Comic'
 *
 */

/**
 * @swagger
 * /api/comics/full:
 *   post:
 *     summary: Create a full comic (with chapters and pages)
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - genre
 *             properties:
 *               title:
 *                 type: string
 *                 example: "My First Comic"
 *               description:
 *                 type: string
 *                 example: "A fun story about heroes"
 *               genre:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Action", "Adventure"]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["funny", "hero"]
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: draft
 *               publishType:
 *                 type: string
 *                 enum: [free, paid]
 *                 example: free
 *               price:
 *                 type: number
 *                 example: 5.99
 *               totalPages:
 *                 type: number
 *                 example: 10
 *               nftDetails:
 *                 type: object
 *                 properties:
 *                   mintStatus:
 *                     type: string
 *                     enum: [pending, minted]
 *                     example: pending
 *                   tokenId:
 *                     type: string
 *                     example: "12345"
 *                   contractAddress:
 *                     type: string
 *                     example: "0xABCDEF123456"
 *                   maxSupply:
 *                     type: number
 *                     example: 100
 *                   currentSupply:
 *                     type: number
 *                     example: 0
 *                   royaltyPercentage:
 *                     type: number
 *                     example: 10
 *               coverImage:
 *                 type: string
 *                 format: binary
 *                 description: Cover image file
 *               chapters:
 *                 type: string
 *                 description: JSON stringified array of chapters. Each chapter contains `chapterNumber`, `title`, and `pages`. Each page can have `pageNumber` and `contentType` ("image" or "text").
 *                 example: >
 *                   [
 *                     {
 *                       "chapterNumber": 1,
 *                       "title": "Start",
 *                       "pages": [
 *                         { "pageNumber": 1, "contentType": "image" },
 *                         { "pageNumber": 2, "contentType": "text", "textContent": "Hello world" }
 *                       ]
 *                     },
 *                     {
 *                       "chapterNumber": 2,
 *                       "title": "Middle",
 *                       "pages": [
 *                         { "pageNumber": 1, "contentType": "image" }
 *                       ]
 *                     }
 *                   ]
 *               pages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Page image files in the same order as defined in `chapters.pages` (only for pages with contentType "image")
 *     responses:
 *       201:
 *         description: Comic created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 comic:
 *                   $ref: '#/components/schemas/Comic'
 *
 * /api/comics/all:
 *   get:
 *     summary: Get all comics
 *     tags: [Comics]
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
 *         description: List of comics
 *
 * /api/comics/user_comic:
 *   get:
 *     summary: Get all user comics
 *     tags: [Comics]
 *     security:
 *        - bearerAuth: []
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
 *         description: List of comics
 *
 * /api/comics/{id}/cover:
 *   put:
 *     summary: Update a comic's cover image
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Comic ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               coverImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Cover image updated successfully
 *
 * /api/comics/{id}:
 *   get:
 *     summary: Get a comic by ID
 *     tags: [Comics]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Comic ID
 *     responses:
 *       200:
 *         description: Comic found
 *       404:
 *         description: Comic not found
 *
 *   put:
 *     summary: Update a comic
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Comic ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ComicUpdate"
 *     responses:
 *       200:
 *         description: Comic updated successfully
 *
 *   delete:
 *     summary: Delete a comic
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Comic ID
 *     responses:
 *       200:
 *         description: Comic deleted successfully
 */

router.post(
  "/",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadSingle("coverImage"),
  comicController.create
);

router.post(
  "/full",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadFields([
    { name: "coverImage", maxCount: 1 },
    { name: "pages", maxCount: 50 },
  ]),
  comicController.createFullComic
);

router.get("/user_comic", auth, comicController.getComicsByUser);

router.get("/all", comicController.getAll);

router.get("/:id", comicController.getOne);

router.put("/:id", auth, verifyRole(Roles.CREATOR), comicController.update);

router.put(
  "/:id/cover",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadSingle("coverImage"),
  comicController.updateCover
);

router.delete("/:id", auth, verifyRole(Roles.CREATOR), comicController.delete);

export default router;
