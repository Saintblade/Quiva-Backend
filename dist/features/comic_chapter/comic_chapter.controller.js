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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chapterController = void 0;
const comic_chapter_service_1 = require("./comic_chapter.service");
const ResponseHandler_1 = require("../../error/ResponseHandler");
const mongoose_1 = __importDefault(require("mongoose"));
exports.chapterController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!req._id)
                    return (0, ResponseHandler_1.ErrorHandler)(res, "Unauthorized", 401);
                const creatorId = new mongoose_1.default.Types.ObjectId(req._id).toString();
                const { comicId, chapterNumber, title, pages } = req.body;
                const uploadedFiles = req.files || [];
                const pageData = Array.isArray(pages) ? pages : JSON.parse(pages);
                const filePaths = uploadedFiles.map((f) => f.path);
                const chapter = yield comic_chapter_service_1.chapterService.createChapter({ comicId, chapterNumber, title, pages: pageData }, creatorId, filePaths);
                return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Comic Chapter Created Successfully", {
                    chapter,
                });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message || "Failed to create chapter", 400);
            }
        });
    },
    getAll(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { limit = 20, skip = 0 } = req.query;
                const chapters = yield comic_chapter_service_1.chapterService.getAllChapters(Number(limit), Number(skip));
                (0, ResponseHandler_1.ResponseHandler)(res, 200, "All Comic Chatper ", {
                    chapters,
                });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getOne(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapter = yield comic_chapter_service_1.chapterService.getChapterById(req.params.id);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Single Comic Chatper ", {
                    chapter,
                });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getByComic(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapters = yield comic_chapter_service_1.chapterService.getChaptersByComic(req.params.comicId);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic Chatper ", {
                    chapters,
                });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    update(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapter = yield comic_chapter_service_1.chapterService.updateChapter(req.params.id, req.body);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic Chatper Update Successfull ", {
                    chapter,
                });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    delete(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield comic_chapter_service_1.chapterService.deleteChapter(req.params.id);
                return (0, ResponseHandler_1.ResponseHandler)(res, 204, "Chapter deleted");
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
};
