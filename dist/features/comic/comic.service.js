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
const mongoose_1 = __importDefault(require("mongoose"));
const comic_repository_1 = require("./comic.repository");
const comic_type_1 = require("./comic.type");
const comic_chapter_repository_1 = require("../comic_chapter/comic_chapter.repository");
const comic_page_repository_1 = require("../comic_page/comic_page.repository");
const comic_page_type_1 = require("../comic_page/comic_page.type");
const nft_service_1 = require("../nft/nft.service");
const nft_type_1 = require("../nft/nft.type");
const pinata_1 = __importDefault(require("../../lib/pinata"));
const transaction_service_1 = require("../transaction/transaction.service");
class ComicService {
    normalizePublishType(publishType) {
        if (!publishType)
            return comic_type_1.PublishType.FREE;
        const lower = publishType.toLowerCase();
        return lower === "nft" ? comic_type_1.PublishType.NFT : comic_type_1.PublishType.FREE;
    }
    normalizeArrayField(value) {
        if (!value)
            return [];
        if (Array.isArray(value)) {
            return value
                .flatMap((v) => v.split(","))
                .map((v) => v.trim())
                .filter(Boolean);
        }
        return value
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
    }
    buildComicQuery(filters) {
        const orConditions = [];
        if (filters.search) {
            orConditions.push({ title: { $regex: filters.search, $options: "i" } }, { description: { $regex: filters.search, $options: "i" } });
        }
        if (filters.genre) {
            const genres = this.normalizeArrayField(filters.genre);
            orConditions.push({
                genre: { $elemMatch: { $regex: genres.join("|"), $options: "i" } },
            });
        }
        if (filters.tags) {
            const tags = this.normalizeArrayField(filters.tags);
            orConditions.push({
                tags: { $elemMatch: { $regex: tags.join("|"), $options: "i" } },
            });
        }
        const query = {};
        if (filters.publishType)
            query.publishType = filters.publishType;
        if (filters.status)
            query.status = filters.status;
        if (orConditions.length > 0)
            query.$or = orConditions;
        return query;
    }
    getSortOptions(sortBy, sortOrder) {
        const validSortFields = [
            "createdAt",
            "updatedAt",
            "publishedAt",
            "views",
            "likes",
            "title",
            "totalPages",
        ];
        const sortField = validSortFields.includes(sortBy || "")
            ? sortBy
            : "createdAt";
        const order = sortOrder === "asc" ? 1 : -1;
        return { [sortField]: order };
    }
    createComic(data, filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            const { creatorId, nftDetails, publishType } = data, rest = __rest(data, ["creatorId", "nftDetails", "publishType"]);
            const parsedNftDetails = this.parseNftDetails(nftDetails);
            const normalizedPublishType = this.normalizePublishType(publishType);
            if (normalizedPublishType === comic_type_1.PublishType.NFT && !(parsedNftDetails === null || parsedNftDetails === void 0 ? void 0 : parsedNftDetails.price)) {
                throw new Error("Price is required for NFT comics");
            }
            let coverUrl = data.coverImage;
            let coverCid;
            if (filePath) {
                const upload = yield pinata_1.default.uploadFile(filePath);
                // const upload = await CloudinaryService.uploadSingleImage(filePath);
                coverUrl = upload.url;
                coverCid = upload.upload.cid;
                // coverUrl = upload.secure_url;
            }
            const payload = Object.assign(Object.assign({}, rest), { coverImage: coverUrl, coverImageCid: coverCid, publishType: normalizedPublishType, creatorId, genre: this.normalizeArrayField(data.genre), tags: this.normalizeArrayField(data.tags) });
            if (normalizedPublishType === comic_type_1.PublishType.FREE) {
                delete payload.price;
            }
            const comic = yield comic_repository_1.comicRepository.create(payload);
            if (normalizedPublishType === comic_type_1.PublishType.NFT) {
                if (!(parsedNftDetails === null || parsedNftDetails === void 0 ? void 0 : parsedNftDetails.price)) {
                    throw new Error("Price is required for NFT comics");
                }
                const nft = yield nft_service_1.nftService.create(Object.assign(Object.assign({}, parsedNftDetails), { comicId: comic._id, mintStatus: nft_type_1.MintStatus.PENDING, price: parsedNftDetails === null || parsedNftDetails === void 0 ? void 0 : parsedNftDetails.price }));
                comic.nftId = nft._id;
                yield comic.save();
            }
            return comic;
        });
    }
    handleCoverUpload(_a) {
        return __awaiter(this, arguments, void 0, function* ({ creatorId, file, fallbackImage, }) {
            let coverUrl = fallbackImage;
            let coverCid;
            if (file === null || file === void 0 ? void 0 : file.path) {
                const uploadedMap = yield pinata_1.default.uploadAndMap([file.path], creatorId.toString());
                const uploaded = uploadedMap[file.path];
                coverUrl = (uploaded === null || uploaded === void 0 ? void 0 : uploaded.url) || fallbackImage;
                coverCid = uploaded === null || uploaded === void 0 ? void 0 : uploaded.cid;
            }
            return { coverUrl, coverCid };
        });
    }
    createComicBase(_a) {
        return __awaiter(this, arguments, void 0, function* ({ coverCid, coverUrl, creatorId, data, publishType, session, }) {
            return comic_repository_1.comicRepository.createWithSession(Object.assign(Object.assign({}, data), { creatorId, coverImage: coverUrl, coverImageCid: coverCid, publishType, genre: this.normalizeArrayField(data.genre), tags: this.normalizeArrayField(data.tags) }), session);
        });
    }
    attachNFTToComic(comicDoc, nftDetails) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.create(Object.assign(Object.assign({}, nftDetails), { comicId: comicDoc._id, mintStatus: nft_type_1.MintStatus.PENDING, price: nftDetails.price, metadataCid: nftDetails.metadataCid }));
            comicDoc.nftId = nft._id;
            yield comicDoc.save();
        });
    }
    uploadComicMetadata(comicId, creatorId) {
        return __awaiter(this, void 0, void 0, function* () {
            const fullComic = yield this.getComicById(comicId, creatorId);
            if (!fullComic) {
                throw new Error(`Comic not found for metadata generation: ${comicId}`);
            }
            const chaptersMetadata = (fullComic.chapters || []).map((chap) => ({
                chapterNumber: chap.chapterNumber,
                title: chap.title,
                pages: (chap.pages || []).map((p) => ({
                    pageNumber: p.pageNumber,
                    imageUrl: p.imageUrl,
                    imageCid: p.imageCid,
                })),
            }));
            const metadata = {
                name: fullComic.title,
                description: fullComic.description,
                image: fullComic.coverImage,
                attributes: [
                    { trait_type: "Genre", value: fullComic.genre.join(", ") },
                    { trait_type: "Status", value: fullComic.status },
                    { trait_type: "Chapters", value: fullComic.chapters.length },
                    { trait_type: "Total Pages", value: fullComic.totalPages },
                ],
                chapters: chaptersMetadata,
            };
            const uploaded = yield pinata_1.default.uploadJson(metadata);
            return uploaded.cid;
        });
    }
    createChaptersWithPages(_a) {
        return __awaiter(this, arguments, void 0, function* ({ chapters, comicId, creatorId, session, }) {
            let totalPages = 0;
            const chapterIds = [];
            for (const chapter of chapters) {
                const chapterDoc = yield comic_chapter_repository_1.chapterRepository.createWithSession({ comicId, chapterNumber: chapter.chapterNumber, title: chapter.title }, session);
                const pageIds = yield this.createPagesForChapter(chapterDoc._id, chapter.pages || [], creatorId, session);
                totalPages += pageIds.length;
                chapterDoc.pages = pageIds;
                yield comic_chapter_repository_1.chapterRepository.saveWithSession(chapterDoc, session);
                chapterIds.push(chapterDoc._id);
            }
            return { chapterIds, totalPages };
        });
    }
    createPagesForChapter(chapterId, pages, creatorId, session) {
        return __awaiter(this, void 0, void 0, function* () {
            const localPaths = this.getLocalImagePaths(pages);
            const uploadedMap = yield pinata_1.default.uploadAndMap(localPaths, creatorId.toString());
            const pageIds = [];
            for (const page of pages) {
                const upload = uploadedMap[page.imageUrl];
                const imageUrl = (upload === null || upload === void 0 ? void 0 : upload.url) || page.imageUrl;
                const imageCid = upload === null || upload === void 0 ? void 0 : upload.cid;
                const pageDoc = yield comic_page_repository_1.pageRepository.createWithSession({
                    chapterId,
                    pageNumber: page.pageNumber,
                    contentType: page.contentType,
                    imageUrl,
                    imageCid,
                    textContent: page.textContent,
                    designTemplate: page.designTemplate,
                }, session);
                pageIds.push(pageDoc._id);
            }
            return pageIds;
        });
    }
    getLocalImagePaths(pages) {
        const fs = require("fs");
        return pages
            .filter((p) => p.contentType === comic_page_type_1.PageContentType.IMAGE &&
            p.imageUrl &&
            fs.existsSync(p.imageUrl))
            .map((p) => p.imageUrl);
    }
    parseNftDetails(nftDetails) {
        return typeof nftDetails === "string"
            ? JSON.parse(nftDetails)
            : nftDetails || undefined;
    }
    createFullComic(data, file) {
        return __awaiter(this, void 0, void 0, function* () {
            const { creatorId, chapters, nftDetails, coverImage, publishType } = data, rest = __rest(data, ["creatorId", "chapters", "nftDetails", "coverImage", "publishType"]);
            const parsedNftDetails = this.parseNftDetails(nftDetails);
            const normalizedPublishType = this.normalizePublishType(publishType);
            if (normalizedPublishType === comic_type_1.PublishType.NFT && !(parsedNftDetails === null || parsedNftDetails === void 0 ? void 0 : parsedNftDetails.price)) {
                throw new Error("Price is required for NFT comics");
            }
            const session = yield comic_repository_1.comicRepository.startTransaction();
            try {
                const creator_id = new mongoose_1.default.Types.ObjectId(creatorId).toString();
                const { coverUrl, coverCid } = yield this.handleCoverUpload({
                    file,
                    creatorId: creator_id,
                    fallbackImage: coverImage,
                });
                const comicDoc = yield this.createComicBase({
                    data: rest,
                    creatorId: creator_id,
                    publishType: normalizedPublishType,
                    coverUrl: coverUrl,
                    coverCid,
                    session,
                });
                const { chapterIds, totalPages } = yield this.createChaptersWithPages({
                    comicId: comicDoc._id,
                    creatorId: creator_id,
                    chapters: chapters || [],
                    session,
                });
                comicDoc.chapters = chapterIds;
                comicDoc.totalPages = totalPages;
                yield comic_repository_1.comicRepository.saveWithSession(comicDoc, session);
                yield session.commitTransaction();
                session.endSession();
                // if (normalizedPublishType === PublishType.NFT) {
                const metadataCid = yield this.uploadComicMetadata(comicDoc._id.toString(), creatorId.toString());
                yield this.attachNFTToComic(comicDoc, Object.assign(Object.assign({}, parsedNftDetails), { metadataCid }));
                comicDoc.nftMetadataCid = metadataCid;
                yield comicDoc.save();
                // }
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
        return __awaiter(this, arguments, void 0, function* (userId, limit = 20, skip = 0, filters = {}) {
            const query = this.buildComicQuery(Object.assign(Object.assign({}, filters), { creatorId: userId }));
            const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);
            const comics = yield comic_repository_1.comicRepository.getAll(undefined, Object.assign({ creatorId: userId }, query), [{ path: "creatorId", select: "username avatar walletAddress" }], limit, skip, sortOptions);
            const total = yield comic_repository_1.comicRepository.count(query);
            return {
                data: comics,
                pagination: {
                    total,
                    limit,
                    skip,
                    hasMore: skip + comics.length < total,
                    currentPage: Math.floor(skip / limit) + 1,
                    totalPages: Math.ceil(total / limit),
                },
            };
        });
    }
    getComicById(comicId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const comic = yield comic_repository_1.comicRepository.findById(comicId, [
                { path: "creatorId", select: "username avatar walletAddress" },
                { path: "nftId" },
                {
                    path: "chapters",
                    select: "title totalPages chapterNumber createdAt pages",
                    options: { sort: { chapterNumber: 1 } },
                    populate: {
                        path: "pages",
                        select: "pageNumber imageUrl",
                        options: { sort: { pageNumber: 1 } },
                    },
                },
            ]);
            if (!comic)
                return null;
            const hasPaid = yield transaction_service_1.transactionService.hasPurchasedNft(comicId, userId);
            if (!hasPaid) {
                console.log("user hae not by comic");
                const firstChapter = comic.chapters.find((chap) => chap &&
                    typeof chap === "object" &&
                    "pages" in chap &&
                    Array.isArray(chap.pages) &&
                    chap.pages.length > 0);
                if (firstChapter) {
                    firstChapter.pages = firstChapter.pages.slice(0, 1);
                    comic.chapters = [firstChapter];
                }
                else {
                    comic.chapters = [];
                }
            }
            return comic;
        });
    }
    getComicPreviewById(comicId) {
        return __awaiter(this, void 0, void 0, function* () {
            const comic = yield comic_repository_1.comicRepository.findById(comicId, [
                { path: "creatorId", select: "username avatar walletAddress" },
                { path: "nftId" },
                {
                    path: "chapters",
                    select: "title totalPages chapterNumber createdAt",
                    options: { sort: { chapterNumber: 1 }, limit: 1 },
                    populate: {
                        path: "pages",
                        select: "pageNumber imageUrl",
                        options: { sort: { pageNumber: 1 }, limit: 1 },
                    },
                },
            ]);
            return comic;
        });
    }
    getPaidComicById(comicId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const comic = yield comic_repository_1.comicRepository.findById(comicId, [
                { path: "chapters", populate: { path: "pages" } },
            ]);
            if (!comic)
                throw new Error("Comic not found");
            if (comic.publishType === comic_type_1.PublishType.NFT) {
                const hasPaid = yield transaction_service_1.transactionService.hasPurchasedNft(comicId, userId);
                if (!hasPaid)
                    throw new Error("Payment required to access this comic");
            }
            return comic;
        });
    }
    getComics() {
        return __awaiter(this, arguments, void 0, function* (limit = 20, skip = 0, filters = {}) {
            const query = this.buildComicQuery(filters);
            const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);
            const comics = yield comic_repository_1.comicRepository.getAll(undefined, Object.assign({}, query), [
                { path: "creatorId", select: "username avatar walletAddress" },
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
            ], limit, skip, sortOptions);
            const filtered = comics.map((comic) => {
                var _a;
                const comicObj = comic.toObject();
                // if (comicObj.publishType === PublishType.NFT) {
                comicObj.chapters = (_a = comicObj.chapters) === null || _a === void 0 ? void 0 : _a.map((chap) => (Object.assign(Object.assign({}, chap), { pages: [] })));
                // }
                return comicObj;
            });
            const total = yield comic_repository_1.comicRepository.count(query);
            return {
                data: filtered,
                pagination: {
                    total,
                    limit,
                    skip,
                    hasMore: skip + filtered.length < total,
                    currentPage: Math.floor(skip / limit) + 1,
                    totalPages: Math.ceil(total / limit),
                },
            };
        });
    }
    updateCover(id, filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!filePath)
                return comic_repository_1.comicRepository.findById(id);
            const upload = yield pinata_1.default.uploadFile(filePath);
            return comic_repository_1.comicRepository.updateById(id, { coverImage: upload.url });
            // return comicRepository.updateById(id, { coverImage: upload.secure_url });
        });
    }
    updateComic(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const comic = yield comic_repository_1.comicRepository.findById(id);
            if (!comic)
                throw new Error("Comic not found");
            const basicFields = [
                "title",
                "description",
                "tags",
                "genre",
                "status",
            ];
            basicFields.forEach((field) => {
                if (data[field] !== undefined) {
                    comic[field] = data[field];
                }
            });
            // if (comic.publishType === PublishType.NFT && data.nftDetails) {
            if (data.nftDetails) {
                const nftIdStr = new mongoose_1.default.Types.ObjectId(comic.nftId).toString();
                yield nft_service_1.nftService.updateByNftById(nftIdStr, data.nftDetails);
            }
            // }
            yield comic.save();
            return comic;
        });
    }
    updateTokenId(comicId, tokenId) {
        return __awaiter(this, void 0, void 0, function* () {
            const comic = yield comic_repository_1.comicRepository.findById(comicId);
            if (!comic)
                throw new Error("Comic not found");
            // if (comic.publishType === PublishType.NFT && tokenId) {
            const nftIdStr = new mongoose_1.default.Types.ObjectId(comic.nftId).toString();
            yield nft_service_1.nftService.updateByNftById(nftIdStr, { tokenId });
            // }
            yield comic.save();
            return comic;
        });
    }
    deleteComic(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_repository_1.comicRepository.deleteById(id);
        });
    }
}
exports.comicService = new ComicService();
