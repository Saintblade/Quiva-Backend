import { FilterQuery } from "mongoose";
import Repository from "../../contract/repository";
import { IComicDocument } from "./comic.type";
import ComicModel from "./comic.model";

class ComicRepository extends Repository<IComicDocument> {
  constructor() {
    super(ComicModel);
  }

  async findWithSort(
    query: FilterQuery<IComicDocument>,
    sortOptions: any,
    limit: number,
    skip: number,
    populateFields?: any
  ): Promise<IComicDocument[]> {
    try {
      const results = await this._model
        .find(query)
        .sort(sortOptions)
        .limit(limit)
        .skip(skip)
        .populate(populateFields || "")
        .exec();

      return results;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "An error occurred");
    }
  }


  async findUserComicsWithSort(
    query: FilterQuery<IComicDocument>,
    sortOptions: any,
    limit: number,
    skip: number
  ): Promise<IComicDocument[]> {
    try {
      const results = await this._model
        .find(query)
        .sort(sortOptions)
        .limit(limit)
        .skip(skip)
        .populate("creatorId", "username avatar")
        .exec();

      return results;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "An error occurred");
    }
  }
}

export const comicRepository = new ComicRepository();