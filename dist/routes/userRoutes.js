"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = __importDefault(require("../controllers/user.controller"));
const auth_middleware_1 = __importDefault(require("../middleware/auth.middleware"));
const router = express_1.default.Router();
// All user routes require authentication
router.use(auth_middleware_1.default);
/**
 * @openapi
 * /api/user/onboarding:
 *   post:
 *     summary: Complete user onboarding
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *              username:
 *                type: string
 *              bio:
 *                type: string
 *              displayName:
 *                type: string
 *              role:
 *                type: string
 *                enum: [reader, creator]
 *              penName:
 *                type: string
 *              genres:
 *                type: array
 *                items:
 *                  type: string
 *     responses:
 *       200:
 *         description: Onboarding completed
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post('/onboarding', user_controller_1.default.completeOnboarding);
/**
 * @openapi
 * /api/user/check-username:
 *   post:
 *     summary: Check if a username is available
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *     responses:
 *       200:
 *         description: Username availability checked
 *       401:
 *         description: Unauthorized
 */
router.post('/check-username', user_controller_1.default.checkUsername);
/**
 * @openapi
 * /api/user/profile:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile data
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', user_controller_1.default.getProfile);
/**
 * @openapi
 * /api/user/update-profile:
 *   put:
 *     summary: Update the authenticated user's profile
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               bio:
 *                 type: string
 *               avatarUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.put('/update-profile', user_controller_1.default.updateProfile);
/**
 * @openapi
 * /api/user/update-avatar:
 *   post:
 *     summary: Update the authenticated user's avatar
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar updated
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post('/update-avatar', user_controller_1.default.uploadAvatar);
exports.default = router;
