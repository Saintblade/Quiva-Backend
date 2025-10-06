import mongoose, { ClientSession } from "mongoose";
import fs from "fs";
import { pageRepository } from "./comic_page.repository";
import { IComicPage, PageContentType } from "./comic_page.type";
import PinataService from "../../lib/pinata";

class PageService {
  async createSinglePage({
    chapterId,
    pageNumber,
    contentType,
    textContent,
    designTemplate,
    filePath,
  }: Partial<IComicPage> & { filePath?: string }) {
    let imageUrl: string | undefined;
    let imageCid: string | undefined;

    if (
      contentType === PageContentType.IMAGE &&
      filePath &&
      fs.existsSync(filePath)
    ) {
      const upload = await PinataService.uploadMultipleFiles([filePath]);
      imageUrl = upload[0].url;
      imageCid = upload[0].cid;
    }

    return pageRepository.create({
      chapterId,
      pageNumber,
      contentType,
      textContent,
      designTemplate,
      imageUrl,
      imageCid,
    });
  }

  async createMultiplePages(chapterId: string, filePaths: string[]) {
    if (!filePaths || filePaths.length === 0) {
      throw new Error("No files provided");
    }
    const chapter_id = new mongoose.Types.ObjectId(chapterId);
    const uploaded = await PinataService.uploadMultipleFiles(filePaths);
    const pages = [];

    for (let i = 0; i < uploaded.length; i++) {
      const { url, cid } = uploaded[i];
      const page = await pageRepository.create({
        chapterId: chapter_id,
        pageNumber: i + 1,
        contentType: PageContentType.IMAGE,
        imageUrl: url,
        imageCid: cid,
      });
      pages.push(page);
    }

    return pages;
  }

  async updatePageWithUpload(
    id: string,
    data: Partial<IComicPage>,
    filePath?: string
  ) {
    if (
      data.contentType === PageContentType.IMAGE &&
      filePath &&
      fs.existsSync(filePath)
    ) {
      const upload = await PinataService.uploadMultipleFiles([filePath]);
      data.imageUrl = upload[0].url;
      data.imageCid = upload[0].cid;
    }

    return pageRepository.updateById(id, data);
  }

  async getPageById(id: string) {
    return pageRepository.findById(id, ["chapterId"]);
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
    return session
      ? pageRepository.createWithSession(data, session)
      : pageRepository.create(data);
  }

  async updateSesionPage(
    id: string,
    data: Partial<IComicPage>,
    session?: ClientSession
  ) {
    if (session) {
      const doc = await pageRepository.updateById(id, data);
      if (!doc) throw new Error("Page not found");
      return pageRepository.saveWithSession(doc, session);
    }
    return pageRepository.updateById(id, data);
  }
}

export const pageService = new PageService();
