import mongoose, { Schema, Document, Model } from "mongoose";
import { IComicChapter } from "../comic_chapter/comic_chapter.type";
import { IComicPage } from "../comic_page/comic_page.type";

export enum ComicStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export enum PublishType {
  FREE = "free",
  NFT = "nft",
}

export enum MintStatus {
  PENDING = "pending",
  MINTED = "minted",
  FAILED = "failed",
}

export interface IComic {
  creatorId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  coverImage?: string;
  genre: string[];
  tags?: string[];
  chapters: mongoose.Types.ObjectId[] | IComicChapter[];
  totalPages: number;
  status: ComicStatus;
  publishType?: PublishType;
  price?: number;
  nftDetails?: {
    mintStatus: MintStatus;
    tokenId?: string;
    contractAddress?: string;
    maxSupply?: number;
    currentSupply?: number;
    royaltyPercentage?: number;
  };

  views: number;
  likes: number;

  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface IComicDocument extends IComic, Document {
  _id: mongoose.Types.ObjectId;
}

export type TComicID = IComicDocument["_id"];

export type TComicRead = Omit<IComic, "createdAt" | "updatedAt">;

// export type TComicCreate = Omit<
//   IComic,
//   | "views"
//   | "likes"
//   | "chapters"
//   | "totalPages"
//   | "createdAt"
//   | "updatedAt"
//   | "publishedAt"
// > & {
//   coverImage?: string;
//   chapters?: mongoose.Types.ObjectId[] | IComicChapter[];
// };

export type TComicCreate = Omit<
  IComic,
  | "views"
  | "likes"
  | "chapters"
  | "totalPages"
  | "createdAt"
  | "updatedAt"
  | "publishedAt"
> & {
  coverImage?: string;
  chapters?: Array<
    Omit<IComicChapter, "comicId" | "pages" | "createdAt" | "updatedAt"> & {
      pages?: Array<Omit<IComicPage, "chapterId" | "createdAt" | "updatedAt">>;
    }
  >;
};

export type TComicUpdate = Partial<TComicCreate>;
