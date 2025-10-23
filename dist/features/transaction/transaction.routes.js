"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const transaction_controller_1 = require("./transaction.controller");
const auth_1 = require("../../middleware/auth");
const router = (0, express_1.Router)();
/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Transaction management and purchase tracking
 */
/**
 * @swagger
 * /api/transactions:
 *   get:
 *     summary: Get all transactions
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 200
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: List of all transactions
 */
router.get("/", auth_1.auth, transaction_controller_1.transactionController.getAllTransaction);
/**
 * @swagger
 * /api/transactions:
 *   post:
 *     summary: Create a new transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - comicId
 *               - price
 *             properties:
 *               comicId:
 *                 type: string
 *               walletAddress:
 *                 type: string
 *               txHash:
 *                 type: string
 *               price:
 *                 type: number
 *               currency:
 *                 type: string
 *                 example: "HBAR"
 *     responses:
 *       201:
 *         description: Transaction created successfully
 *       400:
 *         description: Invalid input
 */
router.post("/", auth_1.auth, transaction_controller_1.transactionController.createTransaction);
/**
 * @swagger
 * /api/transactions/user/last_purchase:
 *   get:
 *     summary: Get all successful purchases by a user
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successful user purchases
 */
router.get("/user/last_purchase", auth_1.auth, (req, res) => {
    res.send("hello folly");
});
/**
 * @swagger
 * /api/transactions/user/verify_nft/{comicId}:
 *   get:
 *     summary: Check if user buy the nft
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: comicId
 *         schema:
 *           type: string
 *           required: true
 *         description: Filter transactions by comic ID
 *     responses:
 *       200:
 *         description: All user transactions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Transaction'
 *       401:
 *         description: Unauthorized — missing or invalid token
 *       500:
 *         description: Internal server error
 */
router.get("/user/verify_nft/:comicId", auth_1.auth, transaction_controller_1.transactionController.hasPurchasedNft);
/**
 * @swagger
 * /api/transactions/user/all:
 *   get:
 *     summary: Get all transactions by a user (any status)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All user transactions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Transaction'
 *       401:
 *         description: Unauthorized — missing or invalid token
 *       500:
 *         description: Internal server error
 */
router.get("/user/all", auth_1.auth, transaction_controller_1.transactionController.getAllUserPurchase);
/**
 * @swagger
 * /api/transactions/comic/{comicId}:
 *   get:
 *     summary: Get all buyers for a specific comic
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: comicId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Buyers list
 */
router.get("/comic/:comicId", auth_1.auth, transaction_controller_1.transactionController.getBuyersByComic);
/**
 * @swagger
 * /api/transactions/hash/{txHash}:
 *   get:
 *     summary: Get transaction by blockchain transaction hash
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: txHash
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transaction details
 */
router.get("/hash/:txHash", auth_1.auth, transaction_controller_1.transactionController.getByTxHash);
/**
 * @swagger
 * /api/transactions/status:
 *   put:
 *     summary: Update transaction status by txHash
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - txHash
 *               - newStatus
 *             properties:
 *               txHash:
 *                 type: string
 *               newStatus:
 *                 type: string
 *                 enum: [PENDING, SUCCESS, FAILED]
 *     responses:
 *       200:
 *         description: Transaction status updated
 *       400:
 *         description: Invalid status
 */
router.put("/status", auth_1.auth, transaction_controller_1.transactionController.updateStatus);
exports.default = router;
