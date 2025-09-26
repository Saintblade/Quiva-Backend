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
exports.comicService = void 0;
const claudinary_1 = __importDefault(require("../../lib/claudinary"));
const comic_repository_1 = require("./comic.repository");
class ComicService {
    createComic(data, filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            let coverUrl = data.coverImage;
            if (filePath) {
                const upload = yield claudinary_1.default.uploadSingleImage(filePath);
                coverUrl = upload.secure_url;
            }
            const payload = Object.assign(Object.assign({}, data), { coverImage: coverUrl });
            return comic_repository_1.comicRepository.create(payload);
        });
    }
    getComicById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_repository_1.comicRepository.findById(id, ["creatorId", "chapters"]);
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
