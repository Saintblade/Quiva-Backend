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
exports.pageService = void 0;
const comic_page_repository_1 = require("./comic_page.repository");
class PageService {
    createPage(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_page_repository_1.pageRepository.create(data);
        });
    }
    getPageById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return comic_page_repository_1.pageRepository.findById(id, ["chapterId"]);
        });
    }
    uploadPages(chapterId, filePaths) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!filePaths || filePaths.length === 0) {
                throw new Error("No files provided");
            }
            return comic_page_repository_1.pageRepository.uploadPages(chapterId, filePaths);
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
}
exports.pageService = new PageService();
// import { pageRepository } from "./comic_page.repository";
// import { IComicPage } from "./comic_page.type";
// class PageService {
//   async createPage(data: Partial<IComicPage>) {
//     return pageRepository.create(data);
//   }
// async uploadPages(chapterId: string, filePaths: string[]) {
//   if (!filePaths || filePaths.length === 0) {
//     throw new Error("No files provided");
//   }
//   return pageRepository.uploadPages(chapterId, filePaths);
// }
//   async getPageById(id: string) {
//     return pageRepository.findById(id, ["chapterId"]);
//   }
//   async getPagesByChapter(chapterId: string) {
//     return pageRepository.findMany({ chapterId });
//   }
//   async updatePage(id: string, data: Partial<IComicPage>) {
//     return pageRepository.updateById(id, data);
//   }
//   async deletePage(id: string) {
//     return pageRepository.deleteById(id);
//   }
// }
// export const pageService = new PageService();
