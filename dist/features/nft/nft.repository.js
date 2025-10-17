"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.nftRepository = void 0;
const repository_1 = __importDefault(require("../../contract/repository"));
const nft_model_1 = require("./nft.model");
class NftRepository extends repository_1.default {
    constructor() {
        super(nft_model_1.NFTModel);
    }
}
exports.nftRepository = new NftRepository();
