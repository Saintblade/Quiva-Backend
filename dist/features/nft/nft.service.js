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
exports.nftService = void 0;
const nft_repository_1 = require("./nft.repository");
class NftService {
    create(data) {
        return __awaiter(this, void 0, void 0, function* () {
            return nft_repository_1.nftRepository.create(data);
        });
    }
    getAllNft() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield nft_repository_1.nftRepository.getAll();
        });
    }
    findNftByComic(comicId) {
        return __awaiter(this, void 0, void 0, function* () {
            return nft_repository_1.nftRepository.findByEntity({ comicId });
        });
    }
    findNftById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return nft_repository_1.nftRepository.findByEntity({ _id: id });
        });
    }
    updateByComic(comicId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return nft_repository_1.nftRepository.updateOne({ comicId }, data);
        });
    }
    updateByNftById(nftId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            return nft_repository_1.nftRepository.updateById(nftId, data);
        });
    }
}
exports.nftService = new NftService();
