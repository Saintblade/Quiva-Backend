import mongoose from "mongoose";
import CloudinaryService from "../../lib/claudinary";
import { comicRepository } from "./comic.repository";
import { IComic, TComicCreate } from "./comic.type";
import { chapterRepository } from "../comic_chapter/comic_chapter.repository";
import { pageRepository } from "../comic_page/comic_page.repository";

class ComicService {
  async createComic(data: TComicCreate, filePath?: string) {
    let coverUrl: string | undefined = data.coverImage;
    const {
      creatorId,
      description,
      genre,
      status,
      title,
      price,
      tags,
      publishType,
      nftDetails,
    } = data;
    if (filePath) {
      const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.secure_url;
    }

    const payload = {
      creatorId,
      description,
      genre,
      status,
      title,
      price,
      tags,
      publishType,
      nftDetails,
      coverImage: coverUrl,
    };

    return comicRepository.create(payload);
  }
  async getComicsByUser(userId: string, limit = 20, skip = 0) {
    console.log({ userId });
    return comicRepository.getAll(
      undefined,
      { creatorId: userId },
      [
        {
          path: "creatorId",
          select: "username avatar",
        },
      ],
      limit,
      skip
    );
  }

  async createFullComic(data: TComicCreate, filePath?: string) {
    const session = await comicRepository.startTransaction();
    const { creatorId, description, genre, status, title } = data;
    try {
      let coverUrl: string | undefined = data.coverImage;

      if (filePath) {
        const upload = await CloudinaryService.uploadSingleImage(filePath);
        coverUrl = upload.secure_url;
      }

      const comicDoc = await comicRepository.createWithSession(
        {
          creatorId,
          description,
          genre,
          status,
          title,
          coverImage: coverUrl,
        },
        session
      );

      const chapterIds: mongoose.Types.ObjectId[] = [];
      let totalPages = 0;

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

          // Only upload if contentType is image and an image path was provided
          if (page.contentType === "image" && page.imageUrl) {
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

  async getComicById(id: string) {
    return comicRepository.findById(id, [
      {
        path: "creatorId",
        select: "username avatar",
      },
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
