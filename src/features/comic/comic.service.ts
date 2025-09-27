import CloudinaryService from "../../lib/claudinary";
import { comicRepository } from "./comic.repository";
import { IComic, TComicCreate } from "./comic.type";

class ComicService {
  async createComic(data: TComicCreate, filePath?: string) {
    let coverUrl: string | undefined = data.coverImage;

    if (filePath) {
      const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.secure_url;
    }

    const payload = {
      ...data,
      coverImage: coverUrl,
    };

    return comicRepository.create(payload);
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
