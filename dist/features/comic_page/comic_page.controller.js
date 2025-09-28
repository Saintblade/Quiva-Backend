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
exports.pageController = void 0;
const comic_page_service_1 = require("./comic_page.service");
const ResponseHandler_1 = require("../../error/ResponseHandler");
const claudinary_1 = __importDefault(require("../../lib/claudinary"));
const comic_page_type_1 = require("./comic_page.type");
const mongoose_1 = __importDefault(require("mongoose"));
exports.pageController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { 
                // chapterId,
                chapterId, pageNumber, contentType, textContent, designTemplate, } = req.body;
                let imageUrl = undefined;
                if (contentType === "image" && req.file) {
                    const uploadResult = yield claudinary_1.default.uploadSingleImage(req.file.path);
                    imageUrl = uploadResult.secure_url;
                }
                const page = yield comic_page_service_1.pageService.createPage({
                    chapterId,
                    pageNumber,
                    contentType,
                    imageUrl,
                    textContent,
                    designTemplate,
                });
                res.status(201).json(page);
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    upload(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const chapterId = req.params.chapterId;
                const files = req.files;
                const chapter_id = new mongoose_1.default.Types.ObjectId(chapterId);
                if (!files || files.length === 0) {
                    throw new Error("No files uploaded");
                }
                const pages = [];
                for (let i = 0; i < files.length; i++) {
                    const file = files[i];
                    const uploadResult = yield claudinary_1.default.uploadSingleImage(file.path);
                    const page = yield comic_page_service_1.pageService.createPage({
                        chapterId: chapter_id,
                        pageNumber: i + 1,
                        contentType: comic_page_type_1.PageContentType.IMAGE,
                        imageUrl: uploadResult.secure_url,
                    });
                    pages.push(page);
                }
                res.status(201).json(pages);
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getOne(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page = yield comic_page_service_1.pageService.getPageById(req.params.id);
                if (!page)
                    return res.status(404).json({ message: "Page not found" });
                res.json(page);
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getByChapter(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const pages = yield comic_page_service_1.pageService.getPagesByChapter(req.params.chapterId);
                res.json(pages);
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    update(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { contentType, textContent, designTemplate } = req.body;
                let imageUrl;
                if (contentType === "image" && req.file) {
                    const uploadResult = yield claudinary_1.default.uploadSingleImage(req.file.path);
                    imageUrl = uploadResult.secure_url;
                }
                const page = yield comic_page_service_1.pageService.updatePage(req.params.id, {
                    contentType,
                    textContent,
                    designTemplate,
                    imageUrl,
                });
                res.json(page);
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    delete(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield comic_page_service_1.pageService.deletePage(req.params.id);
                res.json({ message: "Page deleted" });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
};
