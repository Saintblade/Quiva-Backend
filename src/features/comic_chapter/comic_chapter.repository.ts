import Repository from "../../contract/repository";
import { ComicChapterModel } from "./comic_chapter.model";
import { IComicChapterDocument } from "./comic_chapter.type";


class ChapterRepository extends Repository<IComicChapterDocument> {
  constructor() {
    super(ComicChapterModel);
  }
}

export const chapterRepository = new ChapterRepository();
