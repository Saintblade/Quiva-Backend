import mongoose, { Schema, Document, Model } from "mongoose";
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
  genre: string[];
  tags?: string[];
  chapters: mongoose.Types.ObjectId[];
  totalPages: number;
  status: ComicStatus;
  publishType?: PublishType;
  price?: number;
  nftId: mongoose.Types.ObjectId;
  // nftDetails?: {
  //   mintStatus: MintStatus;
  //   tokenId?: string;
  //   contractAddress?: string;
  //   maxSupply?: number;
  //   currentSupply?: number;
  //   royaltyPercentage?: number;
  // };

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

export type TComicCreate =
  | (Omit<
      IComic,
      | "views"
      | "likes"
      | "chapters"
      | "totalPages"
      | "createdAt"
      | "updatedAt"
      | "publishedAt"
      | "nftId"
    > & {
      coverImage?: string;
      publishType: PublishType.FREE;
      nftDetails?: never;
      chapters?: Array<
        Omit<IComicChapter, "comicId" | "pages" | "createdAt" | "updatedAt"> & {
          pages?: Array<
            Omit<IComicPage, "chapterId" | "createdAt" | "updatedAt">
          >;
        }
      >;
    })
  | (Omit<
      IComic,
      | "views"
      | "likes"
      | "chapters"
      | "totalPages"
      | "createdAt"
      | "updatedAt"
      | "publishedAt"
      | "nftId"
    > & {
      coverImage?: string;
      publishType: PublishType.NFT;
      nftDetails: TNftCreate;
      chapters?: Array<
        Omit<IComicChapter, "comicId" | "pages" | "createdAt" | "updatedAt"> & {
          pages?: Array<
            Omit<IComicPage, "chapterId" | "createdAt" | "updatedAt">
          >;
        }
      >;
    });

export type TComicUpdate = Partial<TComicCreate>;
