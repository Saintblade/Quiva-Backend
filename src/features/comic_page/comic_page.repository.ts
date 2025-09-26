import Repository from "../../contract/repository";
import { IComicPageDocument } from "./comic_page.type";
import { ComicPageModel } from "./comic_page.model";
import CloudinaryService from "../../lib/claudinary";

class PageRepository extends Repository<IComicPageDocument> {
  constructor() {
    super(ComicPageModel);
  }

  async uploadPages(chapterId: string, filePaths: string[]) {
    const uploads = await CloudinaryService.uploadMultipleImages(filePaths);

    const pages = uploads.map((upload, index) => ({
      chapterId,
      pageNumber: index + 1,
      contentType: "image",
      imageUrl: upload.secure_url,
    }));

    return ComicPageModel.insertMany(pages);
  }
}

export const pageRepository = new PageRepository();
