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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.comicService = void 0;
const claudinary_1 = __importDefault(require("../../lib/claudinary"));
const comic_repository_1 = require("./comic.repository");
const comic_chapter_repository_1 = require("../comic_chapter/comic_chapter.repository");
const comic_page_repository_1 = require("../comic_page/comic_page.repository");
class ComicService {
    createComic(data, filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            let coverUrl = data.coverImage;
            if (filePath) {
                const upload = yield claudinary_1.default.uploadSingleImage(filePath);
                coverUrl = upload.secure_url;
            }
            const { chapters } = data, rest = __rest(data, ["chapters"]);
            const payload = Object.assign(Object.assign({}, rest), { coverImage: coverUrl });
            return comic_repository_1.comicRepository.create(payload);
        });
    }
    createFullComic(data, file) {
        return __awaiter(this, void 0, void 0, function* () {
            const session = yield comic_repository_1.comicRepository.startTransaction();
            try {
                let coverUrl = data.coverImage;
                if (file === null || file === void 0 ? void 0 : file.path) {
                    const upload = yield claudinary_1.default.uploadSingleImage(file.path);
                    coverUrl = upload.secure_url;
                }
                const comicDoc = yield comic_repository_1.comicRepository.createWithSession({
                    creatorId: data.creatorId,
                    title: data.title,
                    description: data.description,
                    genre: data.genre,
                    tags: data.tags,
                    status: data.status,
                    publishType: data.publishType,
                    price: data.price,
                    nftDetails: data.nftDetails,
                    coverImage: coverUrl,
                }, session);
                let totalPages = 0;
                const chapterIds = [];
                for (const chapter of data.chapters || []) {
                    const chapterDoc = yield comic_chapter_repository_1.chapterRepository.createWithSession({
                        comicId: comicDoc._id,
                        chapterNumber: chapter.chapterNumber,
                        title: chapter.title,
                    }, session);
                    const pageIds = [];
                    for (const page of chapter.pages || []) {
                        let pageImageUrl = page.imageUrl;
                        if (page.contentType === "image" && page.imageUrl) {
                            const upload = yield claudinary_1.default.uploadSingleImage(page.imageUrl);
                            pageImageUrl = upload.secure_url;
                        }
                        const pageDoc = yield comic_page_repository_1.pageRepository.createWithSession({
                            chapterId: chapterDoc._id,
                            pageNumber: page.pageNumber,
                            contentType: page.contentType,
                            imageUrl: pageImageUrl,
                            textContent: page.textContent,
                            designTemplate: page.designTemplate,
                        }, session);
                        pageIds.push(pageDoc._id);
                        totalPages++;
                    }
                    chapterDoc.pages = pageIds;
                    yield comic_chapter_repository_1.chapterRepository.saveWithSession(chapterDoc, session);
                    chapterIds.push(chapterDoc._id);
                }
                comicDoc.chapters = chapterIds;
                comicDoc.totalPages = totalPages;
                yield comic_repository_1.comicRepository.saveWithSession(comicDoc, session);
                yield session.commitTransaction();
                session.endSession();
                return comicDoc;
            }
            catch (err) {
                yield session.abortTransaction();
                session.endSession();
                throw err;
            }
        });
    }
    getComicsByUser(userId_1) {
        return __awaiter(this, arguments, void 0, function* (userId, limit = 20, skip = 0) {
            return comic_repository_1.comicRepository.getAll(undefined, { creatorId: userId }, [{ path: "creatorId", select: "username avatar" }], limit, skip);
        });
    }
    getComicById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_repository_1.comicRepository.findById(id, [
                { path: "creatorId", select: "username avatar" },
                {
                    path: "chapters",
                    select: "title totalPages chapterNumber createdAt",
                    options: { sort: { chapterNumber: 1 } },
                    populate: {
                        path: "pages",
                        select: "pageNumber imageUrl",
                        options: { sort: { pageNumber: 1 } },
                    },
                },
            ]);
        });
    }
    getComics() {
        return __awaiter(this, arguments, void 0, function* (limit = 20, skip = 0) {
            return comic_repository_1.comicRepository.getAll(undefined, {}, undefined, limit, skip);
        });
    }
    updateCover(id, filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            const upload = yield claudinary_1.default.uploadSingleImage(filePath);
            return comic_repository_1.comicRepository.updateById(id, { coverImage: upload.secure_url });
        });
    }
    updateComic(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_repository_1.comicRepository.updateById(id, data);
        });
    }
    deleteComic(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_repository_1.comicRepository.deleteById(id);
        });
    }
}
exports.comicService = new ComicService();
