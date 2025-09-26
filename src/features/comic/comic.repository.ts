import Repository from "../../contract/repository";
import { IComicDocument } from "./comic.type";
import ComicModel from "./comic.model";

class ComicRepository extends Repository<IComicDocument> {
  constructor() {
    super(ComicModel);
  }
}

export const comicRepository = new ComicRepository();
