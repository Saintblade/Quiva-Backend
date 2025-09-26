"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.comicRepository = void 0;
const repository_1 = __importDefault(require("../../contract/repository"));
const comic_model_1 = __importDefault(require("./comic.model"));
class ComicRepository extends repository_1.default {
    constructor() {
        super(comic_model_1.default);
    }
}
exports.comicRepository = new ComicRepository();
