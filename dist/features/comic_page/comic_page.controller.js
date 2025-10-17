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
const mongoose_1 = __importDefault(require("mongoose"));
exports.pageController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { chapterId, pageNumber, contentType, textContent, designTemplate, } = req.body;
                console.log({ req: req.body });
                const chapter_id = new mongoose_1.default.Types.ObjectId(chapterId);
                const file = req.file ? req.file.path : undefined;
                const page = yield comic_page_service_1.pageService.createSinglePage({
                    chapterId: chapter_id,
                    pageNumber,
                    contentType,
                    textContent,
                    designTemplate,
                    filePath: file,
                });
                return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Page created successfully", { page });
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
                if (!files || files.length === 0) {
                    return (0, ResponseHandler_1.ErrorHandler)(res, "No files uploaded", 400);
                }
                const chapter_id = new mongoose_1.default.Types.ObjectId(chapterId);
                const filePaths = files.map((f) => f.path);
                const pages = yield comic_page_service_1.pageService.createMultiplePages(chapter_id.toString(), filePaths);
                return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Pages uploaded successfully", {
                    pages,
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
                const page = yield comic_page_service_1.pageService.getPageById(req.params.id);
                if (!page)
                    return (0, ResponseHandler_1.ErrorHandler)(res, "Page not found", 404);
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
                const file = req.file ? req.file.path : undefined;
                const page = yield comic_page_service_1.pageService.updatePageWithUpload(req.params.id, { contentType, textContent, designTemplate }, file);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Page updated successfully", { page });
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
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Page deleted successfully");
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
};
