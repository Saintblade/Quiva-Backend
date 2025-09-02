"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const comic_controller_1 = __importDefault(require("../controllers/comic.controller"));
const auth_middleware_1 = __importDefault(require("../middleware/auth.middleware"));
const creator_middleware_1 = require("../middleware/creator.middleware");
const router = express_1.default.Router();
// Protected routes - require authentication
router.use(auth_middleware_1.default);
// Creator only routes
router.post('/create/script', creator_middleware_1.requireCreatorRole, comic_controller_1.default.createWithScript);
router.post('/create/upload', creator_middleware_1.requireCreatorRole, comic_controller_1.default.createWithUpload);
router.post('/:comicId/script', creator_middleware_1.requireCreatorRole, comic_controller_1.default.saveScript);
router.post('/:comicId/publish', creator_middleware_1.requireCreatorRole, comic_controller_1.default.publishComic);
router.get('/my-comics', creator_middleware_1.requireCreatorRole, comic_controller_1.default.getMyComics);
// Public routes (authenticated users)
router.get('/:comicId', comic_controller_1.default.getComicDetails);
exports.default = router;
