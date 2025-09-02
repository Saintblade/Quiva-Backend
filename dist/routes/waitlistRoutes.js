"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const waitlist_controller_1 = __importDefault(require("../controllers/waitlist.controller"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const router = express_1.default.Router();
// Rate limiter for waitlist signup (prevent spam)
const waitlistLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 requests per hour per IP
    message: 'Too many signup attempts. Please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
// Public routes
router.post('/join', waitlistLimiter, waitlist_controller_1.default.joinWaitlist);
router.get('/verify/:token', waitlist_controller_1.default.verifyEmail);
router.get('/status', waitlist_controller_1.default.checkStatus);
// Admin route (you might want to add admin authentication middleware here)
router.get('/stats', waitlist_controller_1.default.getWaitlistStats);
//
exports.default = router;
