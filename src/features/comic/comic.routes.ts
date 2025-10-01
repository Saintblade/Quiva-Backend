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
 *     summary: Create a basic comic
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
 *               - publishType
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
 *                 example: ["Action", "Adventure"]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["funny", "hero"]
 *               coverImage:
 *                 type: string
 *                 format: binary
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: draft
 *               publishType:
 *                 type: string
 *                 enum: [free, nft]
 *                 example: free
 *               nftDetails:
 *                 type: object
 *                 required:
 *                   - mintStatus
 *                 properties:
 *                   mintStatus:
 *                     type: string
 *                     enum: [pending, minted]
 *                   tokenId:
 *                     type: string
 *                   contractAddress:
 *                     type: string
 *                   maxSupply:
 *                     type: number
 *                   currentSupply:
 *                     type: number
 *                   royaltyPercentage:
 *                     type: number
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
 */

/**
 * @swagger
 * /api/comics:
 *   post:
 *     summary: Create a basic comic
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
 *               - publishType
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
 *                 example: ["Action", "Adventure"]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["funny", "hero"]
 *               coverImage:
 *                 type: string
 *                 format: binary
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: draft
 *               publishType:
 *                 type: string
 *                 enum: [free, nft]
 *                 example: free
 *               nftDetails:
 *                 type: object
 *                 required:
 *                   - mintStatus
 *                 properties:
 *                   mintStatus:
 *                     type: string
 *                     enum: [pending, minted]
 *                   price:
 *                     type: number
 *                     example: 5.99
 *                   tokenId:
 *                     type: string
 *                   contractAddress:
 *                     type: string
 *                   maxSupply:
 *                     type: number
 *                   currentSupply:
 *                     type: number
 *                   royaltyPercentage:
 *                     type: number
 */

/**
 * @swagger
 * /api/comics/full:
 *   post:
 *     summary: Create a full comic (auto-creates Chapter 1 with uploaded pages)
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
 *               - publishType
 *               - pages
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
 *               coverImage:
 *                 type: string
 *                 format: binary
 *                 description: Optional cover image
 *               pages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Page images auto-assigned as Chapter 1
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: draft
 *               publishType:
 *                 type: string
 *                 enum: [free, nft]
 *                 example: free
 *               nftDetails:
 *                 type: object
 *                 required:
 *                   - mintStatus
 *                 properties:
 *                   mintStatus:
 *                     type: string
 *                     enum: [pending, minted]
 *                   price:
 *                     type: number
 *                     example: 5.99
 *                   tokenId:
 *                     type: string
 *                   contractAddress:
 *                     type: string
 *                   maxSupply:
 *                     type: number
 *                   currentSupply:
 *                     type: number
 *                   royaltyPercentage:
 *                     type: number
 */

/**
 * @swagger
 * /api/comics/user_comic:
 *   get:
 *     summary: Get all comics created by the authenticated user
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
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
 *         description: List of user's comics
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

/**
 * @swagger
 * /api/comics/all:
 *   get:
 *     summary: Get all comics
 *     tags: [Comics]
 *     responses:
 *       200:
 *         description: List of all comics
 */
router.get("/all", comicController.getAll);

/**
 * @swagger
 * /api/comics/{id}:
 *   get:
 *     summary: Get comic by ID
 *     tags: [Comics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comic ID
 *     responses:
 *       200:
 *         description: Comic found
 *       404:
 *         description: Comic not found
 */
router.get("/:id", comicController.getOne);

/**
 * @swagger
 * /api/comics/{id}:
 *   put:
 *     summary: Update comic by ID
 *     tags: [Comics]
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
 *             $ref: "#/components/schemas/ComicUpdate"
 *     responses:
 *       200:
 *         description: Comic updated successfully
 */
router.put("/:id", auth, verifyRole(Roles.CREATOR), comicController.update);

/**
 * @swagger
 * /api/comics/{id}/cover:
 *   put:
 *     summary: Update comic cover image
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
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
 */
router.put(
  "/:id/cover",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadSingle("coverImage"),
  comicController.updateCover
);

/**
 * @swagger
 * /api/comics/{id}:
 *   delete:
 *     summary: Delete comic by ID
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Comic ID
 *     responses:
 *       200:
 *         description: Comic deleted successfully
 */
router.delete("/:id", auth, verifyRole(Roles.CREATOR), comicController.delete);

export default router;
