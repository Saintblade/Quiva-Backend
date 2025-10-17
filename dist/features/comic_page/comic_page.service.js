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
exports.pageService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const fs_1 = __importDefault(require("fs"));
const comic_page_repository_1 = require("./comic_page.repository");
const comic_page_type_1 = require("./comic_page.type");
const pinata_1 = __importDefault(require("../../lib/pinata"));
class PageService {
    createSinglePage(_a) {
        return __awaiter(this, arguments, void 0, function* ({ chapterId, pageNumber, contentType, textContent, designTemplate, filePath, }) {
            let imageUrl;
            let imageCid;
            if (contentType === comic_page_type_1.PageContentType.IMAGE &&
                filePath &&
                fs_1.default.existsSync(filePath)) {
                const upload = yield pinata_1.default.uploadMultipleFiles([filePath]);
                imageUrl = upload[0].url;
                imageCid = upload[0].cid;
            }
            return comic_page_repository_1.pageRepository.create({
                chapterId,
                pageNumber,
                contentType,
                textContent,
                designTemplate,
                imageUrl,
                imageCid,
            });
        });
    }
    createMultiplePages(chapterId, filePaths) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!filePaths || filePaths.length === 0) {
                throw new Error("No files provided");
            }
            const chapter_id = new mongoose_1.default.Types.ObjectId(chapterId);
            const uploaded = yield pinata_1.default.uploadMultipleFiles(filePaths);
            const pages = [];
            for (let i = 0; i < uploaded.length; i++) {
                const { url, cid } = uploaded[i];
                const page = yield comic_page_repository_1.pageRepository.create({
                    chapterId: chapter_id,
                    pageNumber: i + 1,
                    contentType: comic_page_type_1.PageContentType.IMAGE,
                    imageUrl: url,
                    imageCid: cid,
                });
                pages.push(page);
            }
            return pages;
        });
    }
    updatePageWithUpload(id, data, filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            if (data.contentType === comic_page_type_1.PageContentType.IMAGE &&
                filePath &&
                fs_1.default.existsSync(filePath)) {
                const upload = yield pinata_1.default.uploadMultipleFiles([filePath]);
                data.imageUrl = upload[0].url;
                data.imageCid = upload[0].cid;
            }
            return comic_page_repository_1.pageRepository.updateById(id, data);
        });
    }
    getPageById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_page_repository_1.pageRepository.findById(id, ["chapterId"]);
        });
    }
    getPagesByChapter(chapterId) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_page_repository_1.pageRepository.findMany({ chapterId });
        });
    }
    updatePage(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_page_repository_1.pageRepository.updateById(id, data);
        });
    }
    deletePage(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_page_repository_1.pageRepository.deleteById(id);
        });
    }
    createSessionPage(data, session) {
        return __awaiter(this, void 0, void 0, function* () {
            return session
                ? comic_page_repository_1.pageRepository.createWithSession(data, session)
                : comic_page_repository_1.pageRepository.create(data);
        });
    }
    updateSesionPage(id, data, session) {
        return __awaiter(this, void 0, void 0, function* () {
            if (session) {
                const doc = yield comic_page_repository_1.pageRepository.updateById(id, data);
                if (!doc)
                    throw new Error("Page not found");
                return comic_page_repository_1.pageRepository.saveWithSession(doc, session);
            }
            return comic_page_repository_1.pageRepository.updateById(id, data);
        });
    }
}
exports.pageService = new PageService();
