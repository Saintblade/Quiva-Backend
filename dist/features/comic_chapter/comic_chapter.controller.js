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
const claudinary_1 = __importDefault(require("../../lib/claudinary"));
const comic_page_service_1 = require("../comic_page/comic_page.service");
exports.chapterController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { comicId, chapterNumber, title, pages } = req.body;
                const chapter = yield comic_chapter_service_1.chapterService.createChapter({
                    comicId,
                    chapterNumber,
                    title,
                });
                const pageIds = [];
                const uploadedFiles = req.files || [];
                if (pages && pages.length > 0) {
                    console.log({ pages });
                    for (let i = 0; i < pages.length; i++) {
                        const pageData = JSON.parse(pages[i]);
                        console.log({ pageData });
                        let imageUrl = pageData.imageUrl;
                        if (pageData.contentType === "image" && uploadedFiles[i]) {
                            const uploadResult = yield claudinary_1.default.uploadSingleImage(uploadedFiles[i].path);
                            imageUrl = uploadResult.secure_url;
                        }
                        const pageDoc = yield comic_page_service_1.pageService.createPage({
                            chapterId: chapter._id,
                            pageNumber: pageData.pageNumber,
                            contentType: pageData.contentType,
                            imageUrl,
                            textContent: pageData.textContent,
                            designTemplate: pageData.designTemplate,
                        });
                        pageIds.push(pageDoc._id);
                    }
                    yield comic_chapter_service_1.chapterService.updateChapter(chapter._id.toString(), {
                        pages: pageIds,
                    });
                }
                const fullChapter = yield comic_chapter_service_1.chapterService.getChapterById(chapter._id.toString());
                return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Comic Chapter Created Successfully", {
                    chapter: fullChapter,
                });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getAll(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { limit = 20, skip = 0 } = req.query;
                const chapters = yield comic_chapter_service_1.chapterService.getAllChapters(Number(limit), Number(skip));
                res.json(chapters);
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
                res.json(chapter);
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
