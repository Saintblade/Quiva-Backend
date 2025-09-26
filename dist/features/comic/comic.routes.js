"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const comic_controller_1 = require("./comic.controller");
const multer_1 = __importDefault(require("../../lib/multer"));
const router = (0, express_1.Router)();
router.post("/", multer_1.default.uploadSingle("coverImage"), comic_controller_1.comicController.create);
router.get("/", comic_controller_1.comicController.getAll);
router.get("/:id", comic_controller_1.comicController.getOne);
router.put("/:id", comic_controller_1.comicController.update);
router.put("/:id/cover", multer_1.default.uploadSingle("coverImage"), comic_controller_1.comicController.updateCover);
router.delete("/:id", comic_controller_1.comicController.delete);
exports.default = router;
