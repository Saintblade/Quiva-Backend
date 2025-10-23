"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const nft_controller_1 = require("./nft.controller");
const router = (0, express_1.Router)();
const controller = new nft_controller_1.NftController();
/**
 * @swagger
 * tags:
 *   name: NFT
 *   description: NFT management and retrieval
 */
/**
 * @swagger
 * /api/nfts:
 *   get:
 *     summary: Health check or test route
 *     tags: [NFT]
 *     responses:
 *       200:
 *         description: NFT service is working
 */
router.get("/", (req, res) => {
    res.send("nft");
});
/**
 * @swagger
 * /api/nfts/all:
 *   get:
 *     summary: Get all NFTs
 *     tags: [NFT]
 *     responses:
 *       200:
 *         description: A list of NFTs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 nfts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/NFTDetails'
 */
router.get("/all", controller.getAllNft);
/**
 * @swagger
 * /api/nfts:
 *   post:
 *     summary: Create a new NFT
 *     tags: [NFT]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NFTCreate'
 *     responses:
 *       201:
 *         description: NFT created successfully
 *       400:
 *         description: Invalid input data
 */
router.post("/", controller.create);
/**
 * @swagger
 * /api/nfts/comic/{comicId}:
 *   get:
 *     summary: Get NFT by Comic ID
 *     tags: [NFT]
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the comic
 *     responses:
 *       200:
 *         description: NFT found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NFTDetails'
 *       404:
 *         description: NFT not found
 */
router.get("/comic/:comicId", controller.findByComic);
/**
 * @swagger
 * /api/nfts/{id}:
 *   get:
 *     summary: Get NFT by ID
 *     tags: [NFT]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the NFT
 *     responses:
 *       200:
 *         description: NFT found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NFTDetails'
 *       404:
 *         description: NFT not found
 */
router.get("/:id", controller.findById);
/**
 * @swagger
 * /api/nfts/comic/{comicId}:
 *   patch:
 *     summary: Update NFT by Comic ID
 *     tags: [NFT]
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *         description: The comic ID associated with the NFT
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NFTUpdate'
 *     responses:
 *       200:
 *         description: NFT updated successfully
 *       404:
 *         description: NFT not found
 */
router.patch("/comic/:comicId", controller.updateByComic);
/**
 * @swagger
 * /api/nfts/{id}:
 *   patch:
 *     summary: Update NFT by ID
 *     tags: [NFT]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The NFT ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/NFTUpdate'
 *     responses:
 *       200:
 *         description: NFT updated successfully
 *       404:
 *         description: NFT not found
 */
router.patch("/:id", controller.updateById);
exports.default = router;
