import mongoose from "mongoose";
import { IComicChapter } from "../comic_chapter/comic_chapter.type";
import { IComicPage } from "../comic_page/comic_page.type";
import { TNftCreate } from "../nft/nft.type";

export enum ComicStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export enum PublishType {
  FREE = "free",
  NFT = "nft",
}

export interface IComic {
  creatorId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  coverImage?: string;
  nftMetadataCid?: string;
  coverImageCid?: string;
  genre: string[];
  tags?: string[];
  chapters: mongoose.Types.ObjectId[];
  totalPages: number;
  status: ComicStatus;
  publishType?: PublishType;
  nftId: mongoose.Types.ObjectId;
  views: number;
  likes: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface IComicDocument extends IComic, mongoose.Document {
  _id: mongoose.Types.ObjectId;
}

export type TComicID = IComicDocument["_id"];
export type TComicRead = Omit<IComic, "createdAt" | "updatedAt">;

type ComicChapterInput = Omit<
  IComicChapter,
  "comicId" | "pages" | "createdAt" | "updatedAt"
> & {
  pages?: Array<Omit<IComicPage, "chapterId" | "createdAt" | "updatedAt">>;
};

export type FreeComicType = {
  title: string;
  description: string;
  coverImage?: string;
  genre: string[];
  tags?: string[];
  chapters?: ComicChapterInput[];
  publishType: PublishType.FREE;
  price?: never;
  nftDetails?: never;
  status?: ComicStatus;
};

export type NFTComicType = {
  title: string;
  description: string;
  coverImage?: string;
  genre: string[];
  tags?: string[];
  chapters?: ComicChapterInput[];
  publishType: PublishType.NFT;
  nftDetails: TNftCreate & { price: number };
  status?: ComicStatus;
};

export interface ComicFilters {
  search?: string;
  genre?: string | string[];
  publishType?: PublishType | string;
  status?: string;
  tags?: string | string[];
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  creatorId?: string;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    skip: number;
    hasMore: boolean;
    currentPage: number;
    totalPages: number;
  };
}
export type TComicCreate = FreeComicType | NFTComicType;

export type TComicCreateInput = TComicCreate & {
  creatorId: mongoose.Types.ObjectId;
};

export type TComicUpdate = Partial<TComicCreate>;
