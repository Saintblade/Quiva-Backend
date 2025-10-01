import mongoose from "mongoose";
import CloudinaryService from "../../lib/claudinary";
import { comicRepository } from "./comic.repository";
import { IComic, TComicCreate } from "./comic.type";
import { chapterRepository } from "../comic_chapter/comic_chapter.repository";
import { pageRepository } from "../comic_page/comic_page.repository";
import { PageContentType } from "../comic_page/comic_page.type";
import { nftService } from "../nft/nft.service";
import { MintStatus } from "../nft/nft.type";

class ComicService {
  async createComic(data: TComicCreate, filePath?: string) {
    let coverUrl = data.coverImage;

    if (filePath) {
      const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.secure_url;
    }

    const { chapters, ...rest } = data;

    const payload = { ...rest, coverImage: coverUrl };
    const comic = await comicRepository.create(payload);
    const comicId = new mongoose.Types.ObjectId(comic._id);
    if (data.publishType === "nft" && data.nftDetails) {
      const nft = await nftService.create({
        ...data.nftDetails,
        comicId,
        mintStatus: MintStatus.PENDING,
      });
      comic.nftId = nft._id;
      await comic.save();
    }
    return comic;
  }
  async createFullComic(data: TComicCreate, file?: Express.Multer.File) {
    const session = await comicRepository.startTransaction();

    try {
      let coverUrl = data.coverImage;

      if (file?.path) {
        const upload = await CloudinaryService.uploadSingleImage(file.path);
        coverUrl = upload.secure_url;
      }

      const comicDoc = await comicRepository.createWithSession(
        {
          creatorId: data.creatorId,
          title: data.title,
          description: data.description,
          genre: data.genre,
          tags: data.tags,
          status: data.status,
          publishType: data.publishType,
          price: data.price,
          // nftDetails: data.nftDetails,
          coverImage: coverUrl,
        },
        session
      );
      const comicId = new mongoose.Types.ObjectId(comicDoc._id);
      if (data.publishType === "nft" && data.nftDetails) {
        const nft = await nftService.create({
          ...data.nftDetails,
          comicId,
          mintStatus: MintStatus.PENDING,
        });
        comicDoc.nftId = nft._id;
        await comicDoc.save();
      }
      let totalPages = 0;
      const chapterIds: mongoose.Types.ObjectId[] = [];

      for (const chapter of data.chapters || []) {
        const chapterDoc = await chapterRepository.createWithSession(
          {
            comicId: comicDoc._id,
            chapterNumber: chapter.chapterNumber,
            title: chapter.title,
          },
          session
        );

        const pageIds: mongoose.Types.ObjectId[] = [];

        for (const page of chapter.pages || []) {
          let pageImageUrl = page.imageUrl;

          if (page.contentType === PageContentType.IMAGE && page.imageUrl) {
            const upload = await CloudinaryService.uploadSingleImage(
              page.imageUrl
            );
            pageImageUrl = upload.secure_url;
          }

          const pageDoc = await pageRepository.createWithSession(
            {
              chapterId: chapterDoc._id,
              pageNumber: page.pageNumber,
              contentType: page.contentType,
              imageUrl: pageImageUrl,
              textContent: page.textContent,
              designTemplate: page.designTemplate,
            },
            session
          );
          pageIds.push(pageDoc._id);
          totalPages++;
        }

        chapterDoc.pages = pageIds as any;
        await chapterRepository.saveWithSession(chapterDoc, session);
        chapterIds.push(chapterDoc._id);
      }

      comicDoc.chapters = chapterIds as any;
      comicDoc.totalPages = totalPages;
      await comicRepository.saveWithSession(comicDoc, session);

      await session.commitTransaction();
      session.endSession();

      return comicDoc;
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }

  async getComicsByUser(userId: string, limit = 20, skip = 0) {
    return comicRepository.getAll(
      undefined,
      { creatorId: userId },
      [{ path: "creatorId", select: "username avatar" }],
      limit,
      skip
    );
  }

  async getComicById(id: string) {
    return comicRepository.findById(id, [
      { path: "creatorId", select: "username avatar" },
      { path: "nftId" },
      {
        path: "chapters",
        select: "title totalPages chapterNumber createdAt",
        options: { sort: { chapterNumber: 1 } },
        populate: {
          path: "pages",
          select: "pageNumber imageUrl",
          options: { sort: { pageNumber: 1 } },
        },
      },
    ]);
  }

  async getComics(limit = 20, skip = 0) {
    return comicRepository.getAll(undefined, {}, undefined, limit, skip);
  }

  async updateCover(id: string, filePath: string) {
    const upload = await CloudinaryService.uploadSingleImage(filePath);
    return comicRepository.updateById(id, { coverImage: upload.secure_url });
  }

  async updateComic(id: string, data: Partial<IComic>) {
    return comicRepository.updateById(id, data);
  }

  async deleteComic(id: string) {
    return comicRepository.deleteById(id);
  }
}

export const comicService = new ComicService();
