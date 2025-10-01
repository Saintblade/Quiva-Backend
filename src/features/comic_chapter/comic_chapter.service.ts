import { ClientSession } from "mongoose";
import { chapterRepository } from "./comic_chapter.repository";
import { IComicChapter } from "./comic_chapter.type";

class ChapterService {
  async createChapter(data: Partial<IComicChapter>) {
    return chapterRepository.create(data);
  }
  async getAllChapters(limit = 20, skip = 0) {
    return chapterRepository.getAll(undefined, {}, undefined, limit, skip);
  }

  async getChapterById(id: string) {
    return chapterRepository.findById(id, ["comicId"]);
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
  async createSessionChapter(
    data: Partial<IComicChapter>,
    session?: ClientSession
  ) {
    if (session) {
      return chapterRepository.createWithSession(data, session);
    }
    return chapterRepository.create(data);
  }
  async updateSesionChapter(
    id: string,
    data: Partial<IComicChapter>,
    session?: ClientSession
  ) {
    if (session) {
      const doc = await chapterRepository.updateById(id, data);
      if (!doc) {
        throw new Error("Chapter not found");
      }
      return chapterRepository.saveWithSession(doc, session);
    }
    return chapterRepository.updateById(id, data);
  }
  
}

export const chapterService = new ChapterService();
