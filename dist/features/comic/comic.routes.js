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
const router = (0, express_1.Router)();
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
 *                 description: Optional cover image file (if not provided, the first page will be used as cover)
 *               pages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Page image files (auto-assigned as Chapter 1 pages in order)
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
router.post("/", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadSingle("coverImage"), comic_controller_1.comicController.create);
router.post("/full", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadFields([
    { name: "coverImage", maxCount: 1 },
    { name: "pages", maxCount: 50 },
]), comic_controller_1.comicController.createFullComic);
router.get("/user_comic", auth_1.auth, comic_controller_1.comicController.getComicsByUser);
router.get("/all", comic_controller_1.comicController.getAll);
router.get("/:id", comic_controller_1.comicController.getOne);
router.put("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_controller_1.comicController.update);
router.put("/:id/cover", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), multer_1.default.uploadSingle("coverImage"), comic_controller_1.comicController.updateCover);
router.delete("/:id", auth_1.auth, (0, verifyRole_1.verifyRole)(user_type_1.Roles.CREATOR), comic_controller_1.comicController.delete);
exports.default = router;
