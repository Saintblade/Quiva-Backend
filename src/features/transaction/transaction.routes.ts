import { Router } from "express";
import { transactionController } from "./transaction.controller";
import { auth } from "../../middleware/auth";

const router = Router();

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
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Transaction'
 */
router.get("/", auth, transactionController.getAllTransaction);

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
 *                 example: "ETH"
 *     responses:
 *       201:
 *         description: Transaction created successfully
 *       400:
 *         description: Invalid input
 */
router.post("/", auth, transactionController.createTransaction);

/**
 * @swagger
 * /api/transactions/user/purchase:
 *   get:
 *     summary: Get all successful purchases by a user
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successful user purchases
 */
router.get("/user/purchase", transactionController.getUserPurchases);

/**
 * @swagger
 * /api/transactions/user/all/status:
 *   get:
 *     summary: Get all transactions by a user (any status)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All user transactions
 */
router.get("/user/all/status", transactionController.getAllUserPurchase);

/**
 * @swagger
 * /transactions/comic/{comicId}:
 *   get:
 *     summary: Get all buyers for a comic
 *     tags: [Transactions]
 * 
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
router.get("/comic/:comicId", transactionController.getBuyersByComic);

/**
 * @swagger
 * /api/transactions/hash/{txHash}:
 *   get:
 *     summary: Get transaction by blockchain transaction hash
 *     tags: [Transactions]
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
router.get("/hash/:txHash", transactionController.getByTxHash);

/**
 * @swagger
 * /api/transactions/status:
 *   put:
 *     summary: Update transaction status by txHash
 *     tags: [Transactions]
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
router.put("/status", transactionController.updateStatus);

export default router;
