"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chapterRepository = void 0;
const repository_1 = __importDefault(require("../../contract/repository"));
const comic_chapter_model_1 = require("./comic_chapter.model");
class ChapterRepository extends repository_1.default {
    constructor() {
        super(comic_chapter_model_1.ComicChapterModel);
    }
}
exports.chapterRepository = new ChapterRepository();
