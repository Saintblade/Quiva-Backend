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
exports.comicController = void 0;
const comic_service_1 = require("./comic.service");
exports.comicController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const filePath = req.file?.path;
                // const filePath = req.file as { [fieldname: string]: Express.Multer.File[] };
                // const filePath = req.files as { [fieldname: string]: Express.Multer.File };
                const file = req.file;
                const filePath = file === null || file === void 0 ? void 0 : file.path;
                const comic = yield comic_service_1.comicService.createComic(req.body, filePath);
                res.status(201).json(comic);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    getOne(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const comic = yield comic_service_1.comicService.getComicById(req.params.id);
                if (!comic)
                    return res.status(404).json({ message: "Comic not found" });
                res.json(comic);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    getAll(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const limit = Number(req.query.limit) || 20;
                const skip = Number(req.query.skip) || 0;
                const comics = yield comic_service_1.comicService.getComics(limit, skip);
                res.json(comics);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    update(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const comic = yield comic_service_1.comicService.updateComic(req.params.id, req.body);
                res.json(comic);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    updateCover(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!req.file)
                    return res.status(400).json({ message: "No file uploaded" });
                const comic = yield comic_service_1.comicService.updateCover(req.params.id, req.file.path);
                res.json(comic);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    delete(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield comic_service_1.comicService.deleteComic(req.params.id);
                res.json({ message: "Comic deleted" });
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
};
