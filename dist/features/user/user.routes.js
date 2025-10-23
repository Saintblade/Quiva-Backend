"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("./user.controller");
const multer_1 = __importDefault(require("../../lib/multer"));
const auth_1 = require("../../middleware/auth");
const router = (0, express_1.Router)();
/**
 * @swagger
 * tags:
 *   name: Users
 *   description: API endpoints for managing users and authentication
 */
/**
 * @swagger
 * /api/auth/wallet/message:
 *   post:
 *     summary: Request a wallet verification message
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - walletAddress
 *             properties:
 *               walletAddress:
 *                 type: string
 *                 example: "0x1234abcd..."
 *     responses:
 *       200:
 *         description: Returns a message to sign for wallet verification
 *
 * /api/auth/wallet/verify:
 *   post:
 *     summary: Verify wallet signature and login
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - walletAddress
 *             properties:
 *               walletAddress:
 *                 type: string
 *                 example: "0x1234abcd..."
 *     responses:
 *       200:
 *         description: Returns access and refresh tokens
 *
 * /api/auth:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/UserCreate"
 *     responses:
 *       201:
 *         description: User created successfully
 *
 *   get:
 *     summary: Get all users
 *     tags: [Users]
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
 *         description: List of users
 *
 * /api/auth/{id}:
 *   get:
 *     summary: Get a user by ID
 *     tags: [Users]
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
 *         description: User found
 *       404:
 *         description: User not found
 *
 *   put:
 *     summary: Update a user by ID
 *     tags: [Users]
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
 *             $ref: "#/components/schemas/UserUpdate"
 *     responses:
 *       200:
 *         description: User updated successfully
 *
 *   delete:
 *     summary: Delete a user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: User deleted successfully
 *
 * /api/auth/{id}/profile:
 *   put:
 *     summary: Update user profile (avatar, banner, display name, bio)
 *     tags: [Users]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               displayName:
 *                 type: string
 *               bio:
 *                 type: string
 *               avatar:
 *                 type: string
 *                 format: binary
 *               banner:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *
 * /api/auth/{id}/email:
 *   put:
 *     summary: Update user email
 *     tags: [Users]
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
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: "user@example.com"
 *     responses:
 *       200:
 *         description: Email updated successfully
 *
 * /api/auth/{id}/username:
 *   put:
 *     summary: Update user username
 *     tags: [Users]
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
 *             type: object
 *             required:
 *               - username
 *             properties:
 *               username:
 *                 type: string
 *                 example: "new_username"
 *     responses:
 *       200:
 *         description: Username updated successfully
 *
 * /api/auth/{id}/become-creator:
 *   put:
 *     summary: Upgrade user role to Creator
 *     tags: [Users]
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
 *         description: User upgraded to creator
 *
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: New access and refresh tokens
 */
router.get("/wallet/message", (req, res) => {
    res.send("user home");
});
router.post("/wallet/message", user_controller_1.getWalletMessage);
router.post("/wallet/verify", user_controller_1.verifyWalletSignature);
router.post("/", user_controller_1.createUser);
router.get("/:id", auth_1.auth, user_controller_1.getUser);
router.get("/", user_controller_1.getUsers);
router.put("/:id", auth_1.auth, user_controller_1.updateUser);
router.delete("/:id", auth_1.auth, user_controller_1.deleteUser);
router.put("/:id/profile", auth_1.auth, multer_1.default.uploadFields([
    { name: "avatar", maxCount: 1 },
    { name: "banner", maxCount: 1 },
]), user_controller_1.updateProfile);
router.put("/:id/email", auth_1.auth, user_controller_1.updateEmail);
router.put("/:id/username", auth_1.auth, user_controller_1.updateUsername);
router.put("/:id/become-creator", auth_1.auth, user_controller_1.becomeCreator);
router.post("/refresh", user_controller_1.refreshToken);
exports.default = router;
