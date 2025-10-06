import mongoose, { Document } from "mongoose";
import { IComicPage, TComicPageCreate } from "../comic_page/comic_page.type";

export interface IComicChapter {
  comicId: mongoose.Types.ObjectId;
  chapterNumber: number;
  title: string;
  pages?: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IComicChapterDocument extends IComicChapter, Document {
  _id: mongoose.Types.ObjectId;
}

export type TComicChapterID = IComicChapterDocument["_id"];

export type TComicChapterRead = Omit<IComicChapter, "createdAt" | "updatedAt">;

export type TComicChapterCreate = Omit<
  IComicChapter,
  "createdAt" | "updatedAt" | "pages" | "_id"
> & {
  pages?: TComicPageCreate[]; // mongoose.Types.ObjectId[];
};
export type TComicChapterUpdate = Partial<TComicChapterCreate>;
