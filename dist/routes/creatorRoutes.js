"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const creator_controller_1 = __importDefault(require("../controllers/creator.controller"));
const auth_middleware_1 = __importDefault(require("../middleware/auth.middleware"));
const creator_middleware_1 = require("../middleware/creator.middleware");
const router = express_1.default.Router();
// All creator routes require authentication
router.use(auth_middleware_1.default);
/**
 * @openapi
 * /api/creator/eligibility:
 *   get:
 *     summary: Check if the authenticated user is eligible to become a creator
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Eligibility status
 *       401:
 *         description: Unauthorized
 */
router.get('/eligibility', creator_controller_1.default.checkCreatorEligibility);
/**
 * @openapi
 * /api/creator/become-creator:
 *   post:
 *     summary: Upgrade the authenticated user to a creator
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User upgraded to creator
 *       400:
 *         description: Not eligible
 *       401:
 *         description: Unauthorized
 */
router.post('/become-creator', creator_controller_1.default.becomeCreator);
/**
 * @openapi
 * /api/creator/dashboard:
 *   get:
 *     summary: Get dashboard data for the authenticated creator
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/dashboard', creator_middleware_1.requireCreatorRole, creator_controller_1.default.getDashboard);
/**
 * @openapi
 * /api/creator/profile:
 *   put:
 *     summary: Update the creator's profile
 *     tags:
 *       - Creator
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayName:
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
 *       403:
 *         description: Forbidden
 */
router.put('/profile', creator_middleware_1.requireCreatorRole, creator_controller_1.default.updateCreatorProfile);
exports.default = router;
