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
// Onboarding
router.post('/onboarding', user_controller_1.default.completeOnboarding);
// Username check (can be called during onboarding)
router.post('/check-username', user_controller_1.default.checkUsername);
// Profile
router.get('/profile', user_controller_1.default.getProfile);
router.put('/update-profile', user_controller_1.default.updateProfile);
// Avatar
router.post('/update-avatar', user_controller_1.default.uploadAvatar);
exports.default = router;
