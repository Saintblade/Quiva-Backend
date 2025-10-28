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
const mongoose_1 = __importDefault(require("mongoose"));
// import ComicModel from "../features/comic/comic.model";
// import { ComicChapterModel } from "../features/comic_chapter/comic_chapter.model";
// import { ComicPageModel } from "../features/comic_page/comic_page.model";
// import {TransactionModel} from "../features/transaction/transaction.model";
// import { NFTModel } from "../features/nft/nft.model";
const connectDB = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mongoUri = process.env.MONGODB_URI;
        console.log("Attempting to connect to MongoDB...", `${mongoUri}`);
        if (!mongoUri) {
            throw new Error("MONGODB_URI is not defined in environment variables");
        }
        const options = {
            serverSelectionTimeoutMS: 5000, // Timeout after 5s
            socketTimeoutMS: 45000, // Close sockets after 45s
        };
        const db = yield mongoose_1.default.connect(mongoUri);
        // await ComicModel.deleteMany({});
        // await ComicChapterModel.deleteMany({});
        // await ComicPageModel.deleteMany({});
        // await TransactionModel.deleteMany({});
        // await NFTModel.deleteMany({});
        console.log("✅ MongoDB Connected Successfully");
        console.log("📍 Connected to:", mongoose_1.default.connection.host);
        return db;
    }
    catch (error) {
        console.error("❌ MongoDB connection error:", error);
        process.exit(1);
    }
});
// Handle connection events
mongoose_1.default.connection.on("disconnected", () => {
    console.log("⚠️ MongoDB disconnected");
});
mongoose_1.default.connection.on("error", (err) => {
    console.error("❌ MongoDB error:", err);
});
exports.default = connectDB;
