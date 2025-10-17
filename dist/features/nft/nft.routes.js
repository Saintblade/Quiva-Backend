"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const nft_controller_1 = require("./nft.controller");
const router = (0, express_1.Router)();
const controller = new nft_controller_1.NftController();
/**
 * @swagger
 * /nfts:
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
 *         description: NFT created
 */
router.post("/", controller.create);
/**
 * @swagger
 * /nfts/comic/{comicId}:
 *   get:
 *     summary: Get NFT by comicId
 *     tags: [NFT]
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: NFT found
 */
router.get("/comic/:comicId", controller.findByComic);
/**
 * @swagger
 * /nfts/{id}:
 *   get:
 *     summary: Get NFT by ID
 *     tags: [NFT]
 */
router.get("/:id", controller.findById);
/**
 * @swagger
 * /nfts/comic/{comicId}:
 *   patch:
 *     summary: Update NFT by comicId
 *     tags: [NFT]
 */
router.patch("/comic/:comicId", controller.updateByComic);
/**
 * @swagger
 * /nfts/{id}:
 *   patch:
 *     summary: Update NFT by nftId
 *     tags: [NFT]
 */
router.patch("/:id", controller.updateById);
exports.default = router;
