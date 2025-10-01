import { ClientSession } from "mongoose";
import { pageRepository } from "./comic_page.repository";
import { IComicPage } from "./comic_page.type";

class PageService {
  async createPage(data: Partial<IComicPage>) {
    return pageRepository.create(data);
  }

  async getPageById(id: string) {
    return pageRepository.findById(id, ["chapterId"]);
  }
  async uploadPages(chapterId: string, filePaths: string[]) {
    if (!filePaths || filePaths.length === 0) {
      throw new Error("No files provided");
    }
    return pageRepository.uploadPages(chapterId, filePaths);
  }
  async getPagesByChapter(chapterId: string) {
    return pageRepository.findMany({ chapterId });
  }

  async updatePage(id: string, data: Partial<IComicPage>) {
    return pageRepository.updateById(id, data);
  }

  async deletePage(id: string) {
    return pageRepository.deleteById(id);
  }
   async createSessionPage(data: Partial<IComicPage>, session?: ClientSession) {
    if (session) {
      return pageRepository.createWithSession(data, session);
    }
    return pageRepository.create(data);
  }
    async updateSesionPage(
      id: string,
      data: Partial<IComicPage>,
      session?: ClientSession
    ) {
      if (session) {
        const doc = await pageRepository.updateById(id, data);
        if (!doc) {
          throw new Error("Chapter not found");
        }
        return pageRepository.saveWithSession(doc, session);
      }
      return pageRepository.updateById(id, data);
    }
}

export const pageService = new PageService();
