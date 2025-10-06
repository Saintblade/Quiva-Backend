import mongoose, { Document } from "mongoose";

export enum PageContentType {
  IMAGE = "image",
  TEXT = "text",
  MIXED = "mixed",
}

export interface IComicPage {
  chapterId: mongoose.Types.ObjectId;
  pageNumber: number;
  contentType: PageContentType;
  imageUrl?: string;
  imageCid?: string;
  textContent?: string;
  designTemplate?: string;
  createdAt: Date;
}

export interface IComicPageDocument extends IComicPage, Document {
  _id: mongoose.Types.ObjectId;
}

export type TComicPageID = IComicPageDocument["_id"];

export type TComicPageRead = Omit<IComicPage, "createdAt">;

export type TComicPageCreate = Omit<
  IComicPage,
  "createdAt" | "updatedAt" | "_id"
>;

export type TComicPageUpdate = Partial<TComicPageCreate>;
