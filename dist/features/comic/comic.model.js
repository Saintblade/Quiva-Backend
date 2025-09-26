"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const comic_type_1 = require("./comic.type");
const DEFAULT_COVER_IMAGE = "https://avatar.iran.liara.run/public";
const comicSchema = new mongoose_1.Schema({
    creatorId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 1000 },
    coverImage: { type: String, default: DEFAULT_COVER_IMAGE },
    genre: { type: [String], required: true },
    tags: [String],
    chapters: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "ComicChapter" }],
    totalPages: { type: Number, default: 0 },
    status: {
        type: String,
        enum: Object.values(comic_type_1.ComicStatus),
        default: comic_type_1.ComicStatus.DRAFT,
    },
    publishType: {
        type: String,
        enum: Object.values(comic_type_1.PublishType),
    },
    price: Number,
    nftDetails: {
        mintStatus: {
            type: String,
            enum: Object.values(comic_type_1.MintStatus),
        },
        tokenId: String,
        contractAddress: String,
        maxSupply: Number,
        currentSupply: { type: Number, default: 0 },
        royaltyPercentage: { type: Number, default: 10 },
    },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    publishedAt: Date,
}, { timestamps: true });
const ComicModel = mongoose_1.default.model("Comic", comicSchema);
exports.default = ComicModel;
