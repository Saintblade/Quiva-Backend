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
exports.pageRepository = void 0;
const repository_1 = __importDefault(require("../../contract/repository"));
const comic_page_model_1 = require("./comic_page.model");
const claudinary_1 = __importDefault(require("../../lib/claudinary"));
class PageRepository extends repository_1.default {
    constructor() {
        super(comic_page_model_1.ComicPageModel);
    }
    uploadPages(chapterId, filePaths) {
        return __awaiter(this, void 0, void 0, function* () {
            const uploads = yield claudinary_1.default.uploadMultipleImages(filePaths);
            const pages = uploads.map((upload, index) => ({
                chapterId,
                pageNumber: index + 1,
                contentType: "image",
                imageUrl: upload.secure_url,
            }));
            return comic_page_model_1.ComicPageModel.insertMany(pages);
        });
    }
}
exports.pageRepository = new PageRepository();
