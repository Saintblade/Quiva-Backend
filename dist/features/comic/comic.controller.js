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
exports.comicController = void 0;
const comic_service_1 = require("./comic.service");
const ResponseHandler_1 = require("../../error/ResponseHandler");
const mongoose_1 = __importDefault(require("mongoose"));
const comic_page_type_1 = require("../comic_page/comic_page.type");
exports.comicController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!req._id)
                    return (0, ResponseHandler_1.ErrorHandler)(res, "Unauthorized", 401);
                const creatorId = new mongoose_1.default.Types.ObjectId(req._id);
                console.log({ creatorId });
                const file = req.file;
                const comicData = req.body.comicData
                    ? JSON.parse(req.body.comicData)
                    : req.body;
                const comic = yield comic_service_1.comicService.createComic(Object.assign(Object.assign({}, comicData), { creatorId }), file === null || file === void 0 ? void 0 : file.path);
                return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Comic created successfully", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    createFullComic(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                if (!req._id)
                    return (0, ResponseHandler_1.ErrorHandler)(res, "Unauthorized", 401);
                const creatorId = new mongoose_1.default.Types.ObjectId(req._id);
                console.log({ creatorId });
                const files = req.files;
                const coverFile = (_a = files === null || files === void 0 ? void 0 : files.coverImage) === null || _a === void 0 ? void 0 : _a[0];
                const pageFiles = (files === null || files === void 0 ? void 0 : files.pages) || [];
                if (!pageFiles.length) {
                    return (0, ResponseHandler_1.ErrorHandler)(res, "At least one page image is required", 400);
                }
                console.log({ body: req.body });
                const comicData = req.body.comicData
                    ? JSON.parse(req.body.comicData)
                    : req.body;
                if (!comicData.chapters) {
                    comicData.chapters = [
                        {
                            chapterNumber: 1,
                            title: "Chapter 1",
                            pages: pageFiles.map((file, index) => ({
                                pageNumber: index + 1,
                                contentType: comic_page_type_1.PageContentType.IMAGE,
                                imageUrl: file.path,
                            })),
                        },
                    ];
                }
                comicData.creatorId = creatorId;
                console.log({ comicData });
                const comic = yield comic_service_1.comicService.createFullComic(comicData, coverFile || pageFiles[0]);
                return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Comic created successfully", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getComicsByUser(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req._id;
                const limit = Number(req.query.limit) || 50;
                const skip = Number(req.query.skip) || 0;
                const comics = yield comic_service_1.comicService.getComicsByUser(userId, limit, skip);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comics by user fetched successfully", {
                    comics,
                });
            }
            catch (error) {
                (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
            }
        });
    },
    getOne(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const comicId = req.params.comicId;
                const userId = req._id;
                const comic = yield comic_service_1.comicService.getComicById(comicId, userId);
                if (!comic)
                    return res.status(404).json({ message: "Comic not found" });
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Single comic fetched", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getOneByPreview(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { comicId } = req.params;
                const comic = yield comic_service_1.comicService.getComicPreviewById(comicId);
                if (!comic)
                    return res.status(404).json({ message: "Comic not found" });
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic preview fetched", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getPaidComicById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = new mongoose_1.default.Types.ObjectId(req._id).toString();
                const { comicId } = req.params;
                const comic = yield comic_service_1.comicService.getPaidComicById(comicId, userId);
                if (!comic)
                    return res.status(404).json({ message: "Comic not found" });
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic preview fetched", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    getAll(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const limit = Number(req.query.limit) || 200;
                const skip = Number(req.query.skip) || 0;
                const search = req.query.search;
                const genre = req.query.genre;
                const publishType = req.query.publishType;
                const status = req.query.status;
                const tags = req.query.tags;
                const sortBy = req.query.sortBy;
                const sortOrder = req.query.sortOrder;
                const comics = yield comic_service_1.comicService.getComics(limit, skip, {
                    genre,
                    publishType,
                    search,
                    sortBy,
                    sortOrder,
                    status,
                    tags,
                });
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "All comics fetched", { comics });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    update(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const comic = yield comic_service_1.comicService.updateComic(req.params.id, req.body);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic updated successfully", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    updateTokenId(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { comicId } = req.params;
                const { tokenId } = req.body;
                const comic = yield comic_service_1.comicService.updateTokenId(comicId, tokenId);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic updated successfully", { comic });
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
    updateCover(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!req.file)
                    return (0, ResponseHandler_1.ErrorHandler)(res, "No file uploaded", 400);
                const comic = yield comic_service_1.comicService.updateCover(req.params.id, req.file.path);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic cover updated successfully", {
                    comic,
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
                yield comic_service_1.comicService.deleteComic(req.params.id);
                return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Comic deleted successfully");
            }
            catch (err) {
                (0, ResponseHandler_1.ErrorHandler)(res, err.message, 400);
            }
        });
    },
};
