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
exports.chapterService = void 0;
const comic_chapter_repository_1 = require("./comic_chapter.repository");
const comic_page_repository_1 = require("../comic_page/comic_page.repository");
const comic_page_type_1 = require("../comic_page/comic_page.type");
const fs_1 = __importDefault(require("fs"));
const pinata_1 = __importDefault(require("../../lib/pinata"));
class ChapterService {
    createChapter(data, creatorId, files) {
        return __awaiter(this, void 0, void 0, function* () {
            const session = yield comic_chapter_repository_1.chapterRepository.startTransaction();
            try {
                const { chapterNumber, comicId, title } = data;
                const pages = Array.isArray(data.pages)
                    ? data.pages
                    : typeof data.pages === "string"
                        ? JSON.parse(data.pages)
                        : [];
                const chapterDoc = yield comic_chapter_repository_1.chapterRepository.createWithSession({ chapterNumber, comicId, title }, session);
                const pageIds = [];
                const imageFilePaths = [];
                for (const [index, page] of pages.entries()) {
                    if (page.contentType === comic_page_type_1.PageContentType.IMAGE &&
                        files &&
                        files[index] &&
                        fs_1.default.existsSync(files[index])) {
                        imageFilePaths.push(files[index]);
                    }
                }
                const uploadedMap = imageFilePaths.length > 0
                    ? yield pinata_1.default.uploadAndMap(imageFilePaths, creatorId)
                    : {};
                for (const [index, pageData] of pages.entries()) {
                    let imageUrl = pageData.imageUrl;
                    let imageCid;
                    if (pageData.contentType === comic_page_type_1.PageContentType.IMAGE &&
                        files &&
                        files[index]) {
                        const upload = uploadedMap[files[index]];
                        if (upload) {
                            imageUrl = upload.url;
                            imageCid = upload.cid;
                        }
                    }
                    const pageDoc = yield comic_page_repository_1.pageRepository.createWithSession({
                        chapterId: chapterDoc._id,
                        pageNumber: pageData.pageNumber,
                        contentType: pageData.contentType,
                        imageUrl,
                        imageCid,
                        textContent: pageData.textContent,
                        designTemplate: pageData.designTemplate,
                    }, session);
                    pageIds.push(pageDoc._id);
                }
                yield comic_chapter_repository_1.chapterRepository.updateWithSession(chapterDoc._id.toString(), { pages: pageIds }, session);
                yield session.commitTransaction();
                session.endSession();
                return this.getChapterById(chapterDoc._id.toString());
            }
            catch (err) {
                yield session.abortTransaction();
                session.endSession();
                throw err;
            }
        });
    }
    getAllChapters() {
        return __awaiter(this, arguments, void 0, function* (limit = 20, skip = 0) {
            return comic_chapter_repository_1.chapterRepository.getAll(undefined, {}, undefined, limit, skip);
        });
    }
    getChapterById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_chapter_repository_1.chapterRepository.findById(id, ["comicId", "pages"]);
        });
    }
    getChaptersByComic(comicId) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_chapter_repository_1.chapterRepository.findMany({ comicId });
        });
    }
    updateChapter(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_chapter_repository_1.chapterRepository.updateById(id, data);
        });
    }
    deleteChapter(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_chapter_repository_1.chapterRepository.deleteById(id);
        });
    }
}
exports.chapterService = new ChapterService();
