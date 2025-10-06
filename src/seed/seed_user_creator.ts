import dotenv from "dotenv";
dotenv.config();

import connectDB from "../config/db";
import { UserModel } from "./../features/user/user.model";
import ComicModel from "./../features/comic/comic.model";
import { ComicChapterModel } from "./../features/comic_chapter/comic_chapter.model";
import { ComicPageModel } from "./../features/comic_page/comic_page.model";
import { Roles } from "./../features/user/user.type";
import { ComicStatus, PublishType } from "./../features/comic/comic.type";
import { PageContentType } from "../features/comic_page/comic_page.type";
import { MintStatus } from "../features/nft/nft.type";




async function seed() {
  try {
    await connectDB();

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

    await UserModel.deleteMany({});
    await ComicModel.deleteMany({});
    await ComicChapterModel.deleteMany({});
    await ComicPageModel.deleteMany({});

    const user = await UserModel.create({
      walletAddress: "0x00F8965CB51DB64276230F43602589941B9c8C5F",
      role: [Roles.READER, Roles.CREATOR, Roles.ADMIN, Roles.SUPERADMIN],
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
      { title: "Free Comic 1", publishType: PublishType.FREE },
      { title: "Free Comic 2", publishType: PublishType.FREE },
      { title: "Free Comic 3", publishType: PublishType.FREE },
      { title: "NFT Comic 1", publishType: PublishType.NFT },
      { title: "NFT Comic 2", publishType: PublishType.NFT },
      { title: "NFT Comic 3", publishType: PublishType.NFT },
    ];

    for (const data of comicsData) {
      const comic = await ComicModel.create({
        creatorId: user._id,
        title: data.title,
        description: `${data.title} description`,
        coverImage,
        genre: ["Action", "Adventure"],
        tags: ["seed", "demo"],
        chapters: [],
        totalPages: 0,
        status: ComicStatus.PUBLISHED,
        publishType: data.publishType,
        nftDetails:
          data.publishType === PublishType.NFT
            ? {
                price: 10,
                mintStatus: MintStatus.PENDING,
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

      const chapter = await ComicChapterModel.create({
        comicId: comic._id,
        chapterNumber: 1,
        title: `${data.title} - Chapter 1`,
        pages: [],
      });

      const pages = [];
      for (let pg = 1; pg <= 5; pg++) {
        const page = await ComicPageModel.create({
          chapterId: chapter._id,
          pageNumber: pg,
          contentType:
            pg % 2 === 0 ? PageContentType.TEXT : PageContentType.IMAGE,
          imageUrl: pg % 2 === 0 ? undefined : coverImage,
          textContent:
            pg % 2 === 0 ? `Text my head  content for page ${pg}` : undefined,
        });
        pages.push(page._id);
      }

      chapter.pages = pages;
      await chapter.save();

      comic.chapters.push(chapter._id);
      comic.totalPages = pages.length;
      await comic.save();
    }

    console.log("Seeded 6 comics with 1 chapter and 5 pages each!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
// migrateComics();
