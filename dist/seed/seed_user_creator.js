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
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const db_1 = __importDefault(require("../config/db"));
const user_model_1 = require("./../features/user/user.model");
const comic_model_1 = __importDefault(require("./../features/comic/comic.model"));
const comic_chapter_model_1 = require("./../features/comic_chapter/comic_chapter.model");
const comic_page_model_1 = require("./../features/comic_page/comic_page.model");
const user_type_1 = require("./../features/user/user.type");
const comic_type_1 = require("./../features/comic/comic.type");
const comic_page_type_1 = require("../features/comic_page/comic_page.type");
const nft_type_1 = require("../features/nft/nft.type");
function seed() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield (0, db_1.default)();
            // const comics = await ComicModel.find({});
            // for (const comic of comics) {
            //   const newGenre = (comic.genre || [])
            //     .flatMap((g: string) => g.split(","))
            //     .map((v: string) => v.trim())
            //     .filter(Boolean);
            //   const newTags = (comic.tags || [])
            //     .flatMap((t: string) => t.split(","))
            //     .map((v: string) => v.trim())
            //     .filter(Boolean);
            //   comic.genre = newGenre;
            //   comic.tags = newTags;
            //   await comic.save();
            // }
            // console.log("Migration completed");
            yield user_model_1.UserModel.deleteMany({});
            yield comic_model_1.default.deleteMany({});
            yield comic_chapter_model_1.ComicChapterModel.deleteMany({});
            yield comic_page_model_1.ComicPageModel.deleteMany({});
            const user = yield user_model_1.UserModel.create({
                walletAddress: "0x00F8965CB51DB64276230F43602589941B9c8C5F",
                role: [user_type_1.Roles.READER, user_type_1.Roles.CREATOR, user_type_1.Roles.ADMIN, user_type_1.Roles.SUPERADMIN],
                emailVerified: true,
                onboardingCompleted: true,
                creatorProfile: {
                    penName: "Seeded Creator",
                    genres: ["Action", "Adventure"],
                    verified: true,
                },
            });
            console.log("Seeded user:", user.walletAddress);
            const coverImage = "https://avatar.iran.liara.run/public";
            const comicsData = [
                { title: "Free Comic 1", publishType: comic_type_1.PublishType.FREE },
                { title: "Free Comic 2", publishType: comic_type_1.PublishType.FREE },
                { title: "Free Comic 3", publishType: comic_type_1.PublishType.FREE },
                { title: "NFT Comic 1", publishType: comic_type_1.PublishType.NFT },
                { title: "NFT Comic 2", publishType: comic_type_1.PublishType.NFT },
                { title: "NFT Comic 3", publishType: comic_type_1.PublishType.NFT },
            ];
            for (const data of comicsData) {
                const comic = yield comic_model_1.default.create({
                    creatorId: user._id,
                    title: data.title,
                    description: `${data.title} description`,
                    coverImage,
                    genre: ["Action", "Adventure"],
                    tags: ["seed", "demo"],
                    chapters: [],
                    totalPages: 0,
                    status: comic_type_1.ComicStatus.PUBLISHED,
                    publishType: data.publishType,
                    nftDetails: data.publishType === comic_type_1.PublishType.NFT
                        ? {
                            price: 10,
                            mintStatus: nft_type_1.MintStatus.PENDING,
                            tokenId: undefined,
                            contractAddress: undefined,
                            maxSupply: 100,
                            currentSupply: 0,
                            royaltyPercentage: 10,
                        }
                        : undefined,
                    views: 0,
                    likes: 0,
                    publishedAt: new Date(),
                });
                const chapter = yield comic_chapter_model_1.ComicChapterModel.create({
                    comicId: comic._id,
                    chapterNumber: 1,
                    title: `${data.title} - Chapter 1`,
                    pages: [],
                });
                const pages = [];
                for (let pg = 1; pg <= 5; pg++) {
                    const page = yield comic_page_model_1.ComicPageModel.create({
                        chapterId: chapter._id,
                        pageNumber: pg,
                        contentType: pg % 2 === 0 ? comic_page_type_1.PageContentType.TEXT : comic_page_type_1.PageContentType.IMAGE,
                        imageUrl: pg % 2 === 0 ? undefined : coverImage,
                        textContent: pg % 2 === 0 ? `Text my head  content for page ${pg}` : undefined,
                    });
                    pages.push(page._id);
                }
                chapter.pages = pages;
                yield chapter.save();
                comic.chapters.push(chapter._id);
                comic.totalPages = pages.length;
                yield comic.save();
            }
            console.log("Seeded 6 comics with 1 chapter and 5 pages each!");
            process.exit(0);
        }
        catch (err) {
            console.error("Seeding failed:", err);
            process.exit(1);
        }
    });
}
seed();
// migrateComics();
