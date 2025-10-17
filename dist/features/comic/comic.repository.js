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
exports.comicRepository = void 0;
const repository_1 = __importDefault(require("../../contract/repository"));
const comic_model_1 = __importDefault(require("./comic.model"));
class ComicRepository extends repository_1.default {
    constructor() {
        super(comic_model_1.default);
    }
    findWithSort(query, sortOptions, limit, skip, populateFields) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const results = yield this._model
                    .find(query)
                    .sort(sortOptions)
                    .limit(limit)
                    .skip(skip)
                    .populate(populateFields || "")
                    .exec();
                return results;
            }
            catch (error) {
                throw new Error(error instanceof Error ? error.message : "An error occurred");
            }
        });
    }
    findUserComicsWithSort(query, sortOptions, limit, skip) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const results = yield this._model
                    .find(query)
                    .sort(sortOptions)
                    .limit(limit)
                    .skip(skip)
                    .populate("creatorId", "username avatar")
                    .exec();
                return results;
            }
            catch (error) {
                throw new Error(error instanceof Error ? error.message : "An error occurred");
            }
        });
    }
}
exports.comicRepository = new ComicRepository();
