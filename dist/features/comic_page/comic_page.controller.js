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
exports.pageController = void 0;
const comic_page_service_1 = require("./comic_page.service");
exports.pageController = {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page = yield comic_page_service_1.pageService.createPage(req.body);
                res.status(201).json(page);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
            }
        });
    },
    upload(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const files = req.files;
                const filePaths = files.map((f) => f.path);
                const pages = yield comic_page_service_1.pageService.uploadPages(req.params.chapterId, filePaths);
                res.status(201).json(pages);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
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
                res.status(400).json({ message: err.message });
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
                res.status(400).json({ message: err.message });
            }
        });
    },
    update(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page = yield comic_page_service_1.pageService.updatePage(req.params.id, req.body);
                res.json(page);
            }
            catch (err) {
                res.status(400).json({ message: err.message });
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
                res.status(400).json({ message: err.message });
            }
        });
    },
};
