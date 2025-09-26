"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comic_page_controller_1 = require("./comic_page.controller");
const multer_1 = __importDefault(require("../../lib/multer"));
const router = (0, express_1.Router)();
router.post("/", comic_page_controller_1.pageController.create);
router.post("/upload/:chapterId", multer_1.default.uploadMultiple("pages", 20), comic_page_controller_1.pageController.upload);
router.get("/:id", comic_page_controller_1.pageController.getOne);
router.get("/chapter/:chapterId", comic_page_controller_1.pageController.getByChapter);
router.put("/:id", comic_page_controller_1.pageController.update);
router.delete("/:id", comic_page_controller_1.pageController.delete);
exports.default = router;
