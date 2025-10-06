import mongoose, { ClientSession } from "mongoose";
import { chapterRepository } from "./comic_chapter.repository";
import { pageRepository } from "../comic_page/comic_page.repository";
import { IComicChapter, TComicChapterCreate } from "./comic_chapter.type";
import {
  PageContentType,
  TComicPageCreate,
} from "../comic_page/comic_page.type";
import CloudinaryService from "../../lib/claudinary";
import fs from "fs";
import PinataService from "../../lib/pinata";

class ChapterService {
  async createChapter(
    data: TComicChapterCreate,
    creatorId: string,
    files?: string[]
  ) {
    const session = await chapterRepository.startTransaction();

    try {
      const { chapterNumber, comicId, title } = data;

      const pages: TComicPageCreate[] = Array.isArray(data.pages)
        ? data.pages
        : typeof data.pages === "string"
        ? JSON.parse(data.pages)
        : [];

      const chapterDoc = await chapterRepository.createWithSession(
        { chapterNumber, comicId, title },
        session
      );

      const pageIds: mongoose.Types.ObjectId[] = [];
      const imageFilePaths: string[] = [];

      for (const [index, page] of pages.entries()) {
        if (
          page.contentType === PageContentType.IMAGE &&
          files &&
          files[index] &&
          fs.existsSync(files[index])
        ) {
          imageFilePaths.push(files[index]);
        }
      }

      const uploadedMap =
        imageFilePaths.length > 0
          ? await PinataService.uploadAndMap(imageFilePaths, creatorId)
          : {};

      for (const [index, pageData] of pages.entries()) {
        let imageUrl = pageData.imageUrl;
        let imageCid: string | undefined;

        if (
          pageData.contentType === PageContentType.IMAGE &&
          files &&
          files[index]
        ) {
          const upload = uploadedMap[files[index]];
          if (upload) {
            imageUrl = upload.url;
            imageCid = upload.cid;
          }
        }

        const pageDoc = await pageRepository.createWithSession(
          {
            chapterId: chapterDoc._id,
            pageNumber: pageData.pageNumber,
            contentType: pageData.contentType,
            imageUrl,
            imageCid,
            textContent: pageData.textContent,
            designTemplate: pageData.designTemplate,
          },
          session
        );

        pageIds.push(pageDoc._id);
      }

      await chapterRepository.updateWithSession(
        chapterDoc._id.toString(),
        { pages: pageIds },
        session
      );

      await session.commitTransaction();
      session.endSession();

      return this.getChapterById(chapterDoc._id.toString());
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }

  async getAllChapters(limit = 20, skip = 0) {
    return chapterRepository.getAll(undefined, {}, undefined, limit, skip);
  }

  async getChapterById(id: string) {
    return chapterRepository.findById(id, ["comicId", "pages"]);
  }

  async getChaptersByComic(comicId: string) {
    return chapterRepository.findMany({ comicId });
  }

  async updateChapter(id: string, data: Partial<IComicChapter>) {
    return chapterRepository.updateById(id, data);
  }

  async deleteChapter(id: string) {
    return chapterRepository.deleteById(id);
  }
}

export const chapterService = new ChapterService();
