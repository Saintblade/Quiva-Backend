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
exports.NftController = void 0;
const nft_service_1 = require("./nft.service");
class NftController {
    create(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.create(req.body);
            res.status(201).json(nft);
        });
    }
    getAllNft(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.getAllNft();
            res.json({ nft });
        });
    }
    findByComic(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.findNftByComic(req.params.comicId);
            res.json({ nft });
        });
    }
    findById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.findNftById(req.params.id);
            res.json({ nft });
        });
    }
    updateByComic(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.updateByComic(req.params.comicId, req.body);
            res.json({ nft });
        });
    }
    updateById(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            const nft = yield nft_service_1.nftService.updateByNftById(req.params.id, req.body);
            res.json({ nft });
        });
    }
}
exports.NftController = NftController;
