"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chapterController = void 0;
const comic_chapter_service_1 = require("./comic_chapter.service");
exports.chapterController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapter = yield comic_chapter_service_1.chapterService.createChapter(req.body);
                res.status(201).json(chapter);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    getOne(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapter = yield comic_chapter_service_1.chapterService.getChapterById(req.params.id);
                res.json(chapter);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    getByComic(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapters = yield comic_chapter_service_1.chapterService.getChaptersByComic(req.params.comicId);
                res.json(chapters);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    update(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapter = yield comic_chapter_service_1.chapterService.updateChapter(req.params.id, req.body);
                res.json(chapter);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    delete(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield comic_chapter_service_1.chapterService.deleteChapter(req.params.id);
                res.json({ message: "Chapter deleted" });
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    }
};
