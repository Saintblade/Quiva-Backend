import mongoose from "mongoose";
import CloudinaryService from "../../lib/claudinary";
import { comicRepository } from "./comic.repository";
import {
  IComic,
  PublishType,
  TComicCreate,
  TComicCreateInput,
} from "./comic.type";
import { chapterRepository } from "../comic_chapter/comic_chapter.repository";
import { pageRepository } from "../comic_page/comic_page.repository";
import { PageContentType } from "../comic_page/comic_page.type";
import { nftService } from "../nft/nft.service";
import { MintStatus } from "../nft/nft.type";

class ComicService {
  private normalizePublishType(publishType?: string): PublishType {
    if (!publishType) return PublishType.FREE;
    const lower = publishType.toLowerCase();
    return lower === "nft" ? PublishType.NFT : PublishType.FREE;
  }
  async createComic(data: TComicCreateInput, filePath?: string) {
    const { creatorId, nftDetails, publishType, ...rest } = data;

    const normalizedPublishType = this.normalizePublishType(publishType);

    let coverUrl = data.coverImage;
    if (filePath) {
      const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.secure_url;
    }

    const payload: any = {
      ...rest,
      coverImage: coverUrl,
      publishType: normalizedPublishType,
    };

    if (normalizedPublishType === PublishType.FREE) {
      delete payload.price;
    }

    const comic = await comicRepository.create(payload);

    if (normalizedPublishType === PublishType.NFT) {
      if (!nftDetails?.price) {
        throw new Error("Price is required for NFT comics");
      }

      const nft = await nftService.create({
        ...nftDetails,
        comicId: comic._id,
        mintStatus: MintStatus.PENDING,
      });

      comic.nftId = nft._id;
      await comic.save();
    }

    return comic;
  }

  async createFullComic(data: TComicCreateInput, file?: Express.Multer.File) {
    const {
      creatorId,
      chapters,
      nftDetails,
      coverImage,
      publishType,
      ...rest
    } = data;

    const normalizedPublishType = this.normalizePublishType(publishType);

    const session = await comicRepository.startTransaction();

    try {
      let coverUrl = coverImage;
      if (file?.path) {
        const upload = await CloudinaryService.uploadSingleImage(file.path);
        coverUrl = upload.secure_url;
      }

      const comicDoc = await comicRepository.createWithSession(
        { ...rest, coverImage: coverUrl, publishType: normalizedPublishType },
        session
      );

      if (normalizedPublishType === PublishType.NFT) {
        if (!nftDetails?.price) {
          throw new Error("Price is required for NFT comics");
        }

        const nft = await nftService.create({
          ...nftDetails,
          comicId: comicDoc._id,
          mintStatus: MintStatus.PENDING,
        });

        comicDoc.nftId = nft._id;
        await comicDoc.save();
      }

      let totalPages = 0;
      const chapterIds: mongoose.Types.ObjectId[] = [];

      for (const chapter of chapters || []) {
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
  async updateCover(id: string, filePath?: string) {
    if (!filePath) return comicRepository.findById(id); // nothing to update
    const upload = await CloudinaryService.uploadSingleImage(filePath);
    return comicRepository.updateById(id, { coverImage: upload.secure_url });
  }

  async updateComic(id: string, data: Partial<TComicCreate>) {
    const comic = await comicRepository.findById(id);
    if (!comic) throw new Error("Comic not found");

    const basicFields: Array<keyof TComicCreate> = [
      "title",
      "description",
      "tags",
      "genre",
      "status",
    ];
    basicFields.forEach((field) => {
      if (data[field] !== undefined) {
        (comic as any)[field] = data[field];
      }
    });

    if (comic.publishType === PublishType.NFT && data.nftDetails) {
      const nftIdStr = new mongoose.Types.ObjectId(comic.nftId).toString();
      await nftService.updateByNftById(nftIdStr, data.nftDetails);
    }
    await comic.save();
    return comic;
  }

  async deleteComic(id: string) {
    return comicRepository.deleteById(id);
  }
}

export const comicService = new ComicService();
