"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comic_controller_1 = require("./comic.controller");
const multer_1 = __importDefault(require("../../lib/multer"));
const auth_1 = require("../../middleware/auth");
const verifyRole_1 = require("../../middleware/verifyRole");
const user_type_1 = require("../user/user.type");
const optionalAuth_1 = require("../../middleware/optionalAuth");
const router = (0, express_1.Router)();
router.get("/", (req, res) => res.send("hello comics"));
/**
 * @swagger
 * tags:
 *   name: Comics
 *   description: API endpoints for managing comics with search, filter, and pagination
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
 *                   - price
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
 *     responses:
 *       201:
 *         description: Comic created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 status:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     comic:
 *                       $ref: '#/components/schemas/Comic'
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
 *     responses:
 *       201:
 *         description: Comic created successfully
 */
/**
 * @swagger
 * /api/comics/user_comic:
 *   get:
 *     summary: Get all comics created by the authenticated user with filters
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *           maximum: 100
 *         description: Number of comics per page
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *           minimum: 0
 *         description: Number of comics to skip
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title and description
 *         example: "spider"
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Filter by genre (can use multiple times)
 *         example: "Action"
 *       - in: query
 *         name: publishType
 *         schema:
 *           type: string
 *           enum: [free, nft]
 *         description: Filter by publish type
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, published, archived]
 *         description: Filter by status
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Filter by tags (can use multiple times)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, publishedAt, views, likes, title, totalPages]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of user's comics with pagination
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 status:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Comic'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: number
 *                         limit:
 *                           type: number
 *                         skip:
 *                           type: number
 *                         hasMore:
 *                           type: boolean
 *                         currentPage:
 *                           type: number
 *                         totalPages:
 *                           type: number
 */
/**
 * @swagger
 * /api/comics/all:
 *   get:
 *     summary: Get all comics with advanced filtering, search, and pagination
 *     tags: [Comics]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *           maximum: 100
 *         description: Number of comics per page (1-100)
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *           minimum: 0
 *         description: Number of comics to skip for pagination
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for title and description (case-insensitive)
 *         example: "hero"
 *       - in: query
 *         name: genre
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by one or multiple genres
 *         example: "Action"
 *       - in: query
 *         name: publishType
 *         schema:
 *           type: string
 *           enum: [free, nft]
 *         description: Filter by publish type
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, published, archived]
 *         description: Filter by comic status
 *       - in: query
 *         name: tags
 *         schema:
 *           oneOf:
 *             - type: string
 *             - type: array
 *               items:
 *                 type: string
 *         description: Filter by one or multiple tags
 *         example: "demo"
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, publishedAt, views, likes, title, totalPages]
 *           default: createdAt
 *         description: Field to sort results by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order (ascending or descending)
 *     responses:
 *       200:
 *         description: List of all comics with pagination metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: number
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "All comics fetched"
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Comic'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: number
 *                           description: Total number of comics matching filters
 *                           example: 100
 *                         limit:
 *                           type: number
 *                           description: Number of items per page
 *                           example: 20
 *                         skip:
 *                           type: number
 *                           description: Number of items skipped
 *                           example: 0
 *                         hasMore:
 *                           type: boolean
 *                           description: Whether more pages are available
 *                           example: true
 *                         currentPage:
 *                           type: number
 *                           description: Current page number
 *                           example: 1
 *                         totalPages:
 *                           type: number
 *                           description: Total number of pages
 *                           example: 5
 *       400:
 *         description: Bad request (invalid parameters)
 */
router.post("/", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadSingle("coverImage"), comic_controller_1.comicController.create);
router.post("/full", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadFields([
    { name: "coverImage", maxCount: 1 },
    { name: "pages", maxCount: 50 },
]), comic_controller_1.comicController.createFullComic);
router.get("/user_comic", auth_1.auth, comic_controller_1.comicController.getComicsByUser);
router.get("/all", comic_controller_1.comicController.getAll);
/**
 * @swagger
 * /api/comics/{comicId}:
 *   get:
 *     summary: Get a single comic by ID with full details
 *     tags: [Comics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *         description: Comic ID
 *         example: "68fc814bfe045ac7e5849d83"
 *     responses:
 *       200:
 *         description: Comic found with chapters and pages
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 status:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     comic:
 *                       $ref: '#/components/schemas/Comic'
 *       404:
 *         description: Comic not found
 *       400:
 *         description: Invalid comic ID
 */
router.get("/:comicId", optionalAuth_1.optionalAuth, comic_controller_1.comicController.getOne);
/**
 * @swagger
 * /api/comics/preview/{comicId}:
 *   get:
 *     summary: Get a single comic by ID with full details
 *     tags: [Comics]
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *         description: Comic ID
 *         example: "68fc814bfe045ac7e5849d83"
 *     responses:
 *       200:
 *         description: Comic found with chapters and pages
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 status:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     comic:
 *                       $ref: '#/components/schemas/Comic'
 *       404:
 *         description: Comic not found
 *       400:
 *         description: Invalid comic ID
 */
router.get("/preview/:comicId", comic_controller_1.comicController.getOneByPreview);
/**
 * @swagger
 * /api/comics/paid/{comicId}:
 *   get:
 *     summary: Get a single comic by ID with full details but must have paid
 *     tags: [Comics]
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *         description: Comic ID
 *         example: "68fc814bfe045ac7e5849d83"
 *     responses:
 *       200:
 *         description: Comic found with chapters and pages
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 status:
 *                   type: number
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     comic:
 *                       $ref: '#/components/schemas/Comic'
 *       404:
 *         description: Comic not found
 *       400:
 *         description: Invalid comic ID
 */
router.get("/paid/:comicId", comic_controller_1.comicController.getPaidComicById);
/**
 * @swagger
 * /api/comics/{id}:
 *   put:
 *     summary: Update comic basic information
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
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               genre:
 *                 type: array
 *                 items:
 *                   type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               status:
 *                 type: string
 *                 enum: [draft, published, archived]
 *               nftDetails:
 *                 type: object
 *                 properties:
 *                   price:
 *                     type: number
 *                   maxSupply:
 *                     type: number
 *                   royaltyPercentage:
 *                     type: number
 *                   contractAddress:
 *                     type: string
 *     responses:
 *       200:
 *         description: Comic updated successfully
 *       400:
 *         description: Bad request or validation error
 *       404:
 *         description: Comic not found
 */
router.put("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_controller_1.comicController.update);
/**
 * @swagger
 * /api/comics/token/{comicId}:
 *   put:
 *     summary: Update comic after nft is minted so we can use the token id
 *     tags: [Comics]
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
 *               tokenId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Comic updated successfully
 *       400:
 *         description: Bad request or validation error
 *       404:
 *         description: Comic not found
 */
router.put("/token/:comicId", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_controller_1.comicController.updateTokenId);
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
 *             required:
 *               - coverImage
 *             properties:
 *               coverImage:
 *                 type: string
 *                 format: binary
 *                 description: New cover image file
 *     responses:
 *       200:
 *         description: Cover image updated successfully
 *       400:
 *         description: No file uploaded or invalid file
 *       404:
 *         description: Comic not found
 */
router.put("/:id/cover", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadSingle("coverImage"), comic_controller_1.comicController.updateCover);
/**
 * @swagger
 * /api/comics/{id}:
 *   delete:
 *     summary: Delete a comic by ID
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
 *       404:
 *         description: Comic not found
 *       400:
 *         description: Invalid comic ID
 */
router.delete("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_controller_1.comicController.delete);
exports.default = router;
