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
// Check eligibility to become creator
router.get('/eligibility', creator_controller_1.default.checkCreatorEligibility);
// Become a creator (upgrade from reader)
router.post('/become-creator', creator_controller_1.default.becomeCreator);
// Creator-only routes (require creator role)
router.get('/dashboard', creator_middleware_1.requireCreatorRole, creator_controller_1.default.getDashboard);
router.put('/profile', creator_middleware_1.requireCreatorRole, creator_controller_1.default.updateCreatorProfile);
exports.default = router;
