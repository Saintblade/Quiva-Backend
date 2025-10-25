import mongoose, { SortOrder } from "mongoose";
import { comicRepository } from "./comic.repository";
import {
  ComicFilters,
  IComic,
  IComicDocument,
  PublishType,
  TComicCreate,
  TComicCreateInput,
  TComicUpdate,
} from "./comic.type";
import { chapterRepository } from "../comic_chapter/comic_chapter.repository";
import { pageRepository } from "../comic_page/comic_page.repository";
import { IComicPage, PageContentType } from "../comic_page/comic_page.type";
import { nftService } from "../nft/nft.service";
import { MintStatus, TNftCreate } from "../nft/nft.type";
import PinataService from "../../lib/pinata";
import { transactionService } from "../transaction/transaction.service";

class ComicService {
  private normalizePublishType(publishType?: string): PublishType {
    if (!publishType) return PublishType.FREE;
    const lower = publishType.toLowerCase();
    return lower === "nft" ? PublishType.NFT : PublishType.FREE;
  }
  private normalizeArrayField(value?: string | string[]): string[] {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value
        .flatMap((v) => v.split(","))
        .map((v) => v.trim())
        .filter(Boolean);
    }
    return value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }

  private buildComicQuery(filters: ComicFilters): Record<string, any> {
    const orConditions: any[] = [];

    if (filters.search) {
      orConditions.push(
        { title: { $regex: filters.search, $options: "i" } },
        { description: { $regex: filters.search, $options: "i" } }
      );
    }
    if (filters.genre) {
      const genres = this.normalizeArrayField(filters.genre);
      orConditions.push({
        genre: { $elemMatch: { $regex: genres.join("|"), $options: "i" } },
      });
    }
    if (filters.tags) {
      const tags = this.normalizeArrayField(filters.tags);
      orConditions.push({
        tags: { $elemMatch: { $regex: tags.join("|"), $options: "i" } },
      });
    }
    const query: any = {};
    if (filters.publishType) query.publishType = filters.publishType;
    if (filters.status) query.status = filters.status;

    if (orConditions.length > 0) query.$or = orConditions;

    return query;
  }

  private getSortOptions(sortBy?: string, sortOrder?: "asc" | "desc") {
    const validSortFields = [
      "createdAt",
      "updatedAt",
      "publishedAt",
      "views",
      "likes",
      "title",
      "totalPages",
    ];

    const sortField = validSortFields.includes(sortBy || "")
      ? sortBy
      : "createdAt";
    const order: SortOrder = sortOrder === "asc" ? 1 : -1;

    return { [sortField as string]: order };
  }
  async createComic(data: TComicCreateInput, filePath?: string) {
    const { creatorId, nftDetails, publishType, ...rest } = data;
    const parsedNftDetails: TNftCreate = this.parseNftDetails(nftDetails);
    const normalizedPublishType = this.normalizePublishType(publishType);
    if (normalizedPublishType === PublishType.NFT && !parsedNftDetails?.price) {
      throw new Error("Price is required for NFT comics");
    }

    let coverUrl = data.coverImage;
    let coverCid;
    if (filePath) {
      const upload = await PinataService.uploadFile(filePath);
      // const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.url;
      coverCid = upload.upload.cid;

      // coverUrl = upload.secure_url;
    }

    const payload: any = {
      ...rest,
      coverImage: coverUrl,
      coverImageCid: coverCid,
      publishType: normalizedPublishType,
      creatorId,
      genre: this.normalizeArrayField(data.genre),
      tags: this.normalizeArrayField(data.tags),
    };

    if (normalizedPublishType === PublishType.FREE) {
      delete payload.price;
    }

    const comic = await comicRepository.create(payload);

    if (normalizedPublishType === PublishType.NFT) {
      if (!parsedNftDetails?.price) {
        throw new Error("Price is required for NFT comics");
      }

      const nft = await nftService.create({
        ...parsedNftDetails,
        comicId: comic._id,
        mintStatus: MintStatus.PENDING,
        price: parsedNftDetails?.price,
      });

      comic.nftId = nft._id;
      await comic.save();
    }

    return comic;
  }
  private async handleCoverUpload({
    creatorId,
    file,
    fallbackImage,
  }: {
    file: Express.Multer.File | undefined;
    creatorId: string;
    fallbackImage?: string;
  }) {
    let coverUrl = fallbackImage;
    let coverCid: string | undefined;

    if (file?.path) {
      const uploadedMap = await PinataService.uploadAndMap(
        [file.path],
        creatorId.toString()
      );
      const uploaded = uploadedMap[file.path];
      coverUrl = uploaded?.url || fallbackImage;
      coverCid = uploaded?.cid;
    }

    return { coverUrl, coverCid };
  }

  private async createComicBase({
    coverCid,
    coverUrl,
    creatorId,
    data,
    publishType,
    session,
  }: {
    data: any;
    creatorId: string;
    publishType: PublishType;
    coverUrl: string;
    coverCid: string | undefined;
    session: mongoose.ClientSession;
  }) {
    return comicRepository.createWithSession(
      {
        ...data,
        creatorId,
        coverImage: coverUrl,
        coverImageCid: coverCid,
        publishType,
        genre: this.normalizeArrayField(data.genre),
        tags: this.normalizeArrayField(data.tags),
      },
      session
    );
  }

  private async attachNFTToComic(comicDoc: IComicDocument, nftDetails: any) {
    const nft = await nftService.create({
      ...nftDetails,
      comicId: comicDoc._id,
      mintStatus: MintStatus.PENDING,
      price: nftDetails.price,
      metadataCid: nftDetails.metadataCid,
    });

    comicDoc.nftId = nft._id;
    await comicDoc.save();
  }
  private async uploadComicMetadata(comicId: string, creatorId: string) {
    const fullComic = await this.getComicById(comicId, creatorId);
    if (!fullComic) {
      throw new Error(`Comic not found for metadata generation: ${comicId}`);
    }

    const chaptersMetadata = (fullComic.chapters || []).map((chap: any) => ({
      chapterNumber: chap.chapterNumber,
      title: chap.title,
      pages: (chap.pages || []).map((p: IComicPage) => ({
        pageNumber: p.pageNumber,
        imageUrl: p.imageUrl,
        imageCid: p.imageCid,
      })),
    }));

    const metadata = {
      name: fullComic.title,
      description: fullComic.description,
      image: fullComic.coverImage,
      attributes: [
        { trait_type: "Genre", value: fullComic.genre.join(", ") },
        { trait_type: "Status", value: fullComic.status },
        { trait_type: "Chapters", value: fullComic.chapters.length },
        { trait_type: "Total Pages", value: fullComic.totalPages },
      ],
      chapters: chaptersMetadata,
    };
    const uploaded = await PinataService.uploadJson(metadata);
    return uploaded.cid;
  }

  private async createChaptersWithPages({
    chapters,
    comicId,
    creatorId,
    session,
  }: {
    comicId: mongoose.Types.ObjectId;
    creatorId: string;
    chapters: any[];
    session: mongoose.ClientSession;
  }) {
    let totalPages = 0;
    const chapterIds: mongoose.Types.ObjectId[] = [];

    for (const chapter of chapters) {
      const chapterDoc = await chapterRepository.createWithSession(
        { comicId, chapterNumber: chapter.chapterNumber, title: chapter.title },
        session
      );

      const pageIds = await this.createPagesForChapter(
        chapterDoc._id,
        chapter.pages || [],
        creatorId,
        session
      );
      totalPages += pageIds.length;
      chapterDoc.pages = pageIds as any;
      await chapterRepository.saveWithSession(chapterDoc, session);
      chapterIds.push(chapterDoc._id);
    }

    return { chapterIds, totalPages };
  }

  private async createPagesForChapter(
    chapterId: mongoose.Types.ObjectId,
    pages: any[],
    creatorId: string,
    session: mongoose.ClientSession
  ) {
    const localPaths = this.getLocalImagePaths(pages);
    const uploadedMap = await PinataService.uploadAndMap(
      localPaths,
      creatorId.toString()
    );

    const pageIds: mongoose.Types.ObjectId[] = [];

    for (const page of pages) {
      const upload = uploadedMap[page.imageUrl];
      const imageUrl = upload?.url || page.imageUrl;
      const imageCid = upload?.cid;

      const pageDoc = await pageRepository.createWithSession(
        {
          chapterId,
          pageNumber: page.pageNumber,
          contentType: page.contentType,
          imageUrl,
          imageCid,
          textContent: page.textContent,
          designTemplate: page.designTemplate,
        },
        session
      );

      pageIds.push(pageDoc._id);
    }

    return pageIds;
  }

  private getLocalImagePaths(pages: any[]): string[] {
    const fs = require("fs");
    return pages
      .filter(
        (p) =>
          p.contentType === PageContentType.IMAGE &&
          p.imageUrl &&
          fs.existsSync(p.imageUrl)
      )
      .map((p) => p.imageUrl);
  }
  private parseNftDetails(nftDetails: unknown) {
    return typeof nftDetails === "string"
      ? JSON.parse(nftDetails)
      : nftDetails || undefined;
  }

  async createFullComic(data: TComicCreateInput, file?: Express.Multer.File) {
    const {
      creatorId,
      chapters,
      nftDetails,
      coverImage,
      publishType,
      ...rest
    } = data;

    const parsedNftDetails: TNftCreate = this.parseNftDetails(nftDetails);

    const normalizedPublishType = this.normalizePublishType(publishType);

    if (normalizedPublishType === PublishType.NFT && !parsedNftDetails?.price) {
      throw new Error("Price is required for NFT comics");
    }

    const session = await comicRepository.startTransaction();

    try {
      const creator_id = new mongoose.Types.ObjectId(creatorId).toString();
      const { coverUrl, coverCid } = await this.handleCoverUpload({
        file,
        creatorId: creator_id,
        fallbackImage: coverImage,
      });

      const comicDoc = await this.createComicBase({
        data: rest,
        creatorId: creator_id,
        publishType: normalizedPublishType,
        coverUrl: coverUrl!,
        coverCid,
        session,
      });
      const { chapterIds, totalPages } = await this.createChaptersWithPages({
        comicId: comicDoc._id,
        creatorId: creator_id,
        chapters: chapters || [],
        session,
      });

      comicDoc.chapters = chapterIds as any;
      comicDoc.totalPages = totalPages;

      await comicRepository.saveWithSession(comicDoc, session);
      await session.commitTransaction();
      session.endSession();

      // if (normalizedPublishType === PublishType.NFT) {
      const metadataCid = await this.uploadComicMetadata(
        comicDoc._id.toString(),
        creatorId.toString()
      );
      await this.attachNFTToComic(comicDoc, {
        ...parsedNftDetails,
        metadataCid,
      });
      comicDoc.nftMetadataCid = metadataCid;
      await comicDoc.save();
      // }
      return comicDoc;
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }

  async getComicsByUser(
    userId: string,
    limit = 20,
    skip = 0,
    filters: Omit<ComicFilters, "creatorId"> = {}
  ) {
    const query = this.buildComicQuery({ ...filters, creatorId: userId });

    const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);
    const comics = await comicRepository.getAll(
      undefined,
      { creatorId: userId, ...query },
      [{ path: "creatorId", select: "username avatar walletAddress" }],
      limit,
      skip,
      sortOptions
    );
    const total = await comicRepository.count(query);

    return {
      data: comics,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + comics.length < total,
        currentPage: Math.floor(skip / limit) + 1,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getComicById(comicId: string, userId: string) {
    const comic = await comicRepository.findById(comicId, [
      { path: "creatorId", select: "username avatar walletAddress" },
      { path: "nftId" },
      {
        path: "chapters",
        select: "title totalPages chapterNumber createdAt pages",
        options: { sort: { chapterNumber: 1 } },
        populate: {
          path: "pages",
          select: "pageNumber imageUrl",
          options: { sort: { pageNumber: 1 } },
        },
      },
    ]);

    if (!comic) return null;
    const hasPaid = await transactionService.hasPurchasedNft(comicId, userId);

    if (!hasPaid) {
      console.log("user hae not by comic");
      const firstChapter: any = comic.chapters.find(
        (chap: any) =>
          chap &&
          typeof chap === "object" &&
          "pages" in chap &&
          Array.isArray(chap.pages) &&
          chap.pages.length > 0
      );

      if (firstChapter) {
        firstChapter.pages = firstChapter.pages.slice(0, 1);
        comic.chapters = [firstChapter];
      } else {
        comic.chapters = [];
      }
    }

    return comic;
  }

  async getComicPreviewById(comicId: string) {
    const comic = await comicRepository.findById(comicId, [
      { path: "creatorId", select: "username avatar walletAddress" },
      { path: "nftId" },
      {
        path: "chapters",
        select: "title totalPages chapterNumber createdAt",
        options: { sort: { chapterNumber: 1 }, limit: 1 },
        populate: {
          path: "pages",
          select: "pageNumber imageUrl",
          options: { sort: { pageNumber: 1 }, limit: 1 },
        },
      },
    ]);

    return comic;
  }
  async getPaidComicById(comicId: string, userId: string) {
    const comic = await comicRepository.findById(comicId, [
      { path: "chapters", populate: { path: "pages" } },
    ]);

    if (!comic) throw new Error("Comic not found");
    if (comic.publishType === PublishType.NFT) {
      const hasPaid = await transactionService.hasPurchasedNft(comicId, userId);
      if (!hasPaid) throw new Error("Payment required to access this comic");
    }

    return comic;
  }

  async getComics(limit = 20, skip = 0, filters: ComicFilters = {}) {
    const query = this.buildComicQuery(filters);
    const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);

    const comics = await comicRepository.getAll(
      undefined,
      { ...query },
      [
        { path: "creatorId", select: "username avatar walletAddress" },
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
      ],
      limit,
      skip,
      sortOptions
    );

    const filtered = comics.map((comic) => {
      const comicObj = comic.toObject();
      // if (comicObj.publishType === PublishType.NFT) {
      comicObj.chapters = comicObj.chapters?.map((chap: any) => ({
        ...chap,
        pages: [],
      }));
      // }
      return comicObj;
    });

    const total = await comicRepository.count(query);

    return {
      data: filtered,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + filtered.length < total,
        currentPage: Math.floor(skip / limit) + 1,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateCover(id: string, filePath?: string) {
    if (!filePath) return comicRepository.findById(id);
    const upload = await PinataService.uploadFile(filePath);

    return comicRepository.updateById(id, { coverImage: upload.url });
    // return comicRepository.updateById(id, { coverImage: upload.secure_url });
  }

  async updateComic(id: string, data: Partial<TComicUpdate>) {
    const comic = await comicRepository.findById(id);
    if (!comic) throw new Error("Comic not found");

    const basicFields: Array<keyof TComicCreate> = [
      "title",
      "description",
      "tags",
      "genre",
      "status",
    ];

    basicFields.forEach((field) => {
      if (data[field] !== undefined) {
        (comic as any)[field] = data[field];
      }
    });

    // if (comic.publishType === PublishType.NFT && data.nftDetails) {
    if (data.nftDetails) {
      const nftIdStr = new mongoose.Types.ObjectId(comic.nftId).toString();
      await nftService.updateByNftById(nftIdStr, data.nftDetails);
    }
    // }

    await comic.save();
    return comic;
  }
  async updateTokenId(comicId: string, tokenId: string) {
    const comic = await comicRepository.findById(comicId);
    if (!comic) throw new Error("Comic not found");

    // if (comic.publishType === PublishType.NFT && tokenId) {
    const nftIdStr = new mongoose.Types.ObjectId(comic.nftId).toString();
    await nftService.updateByNftById(nftIdStr, { tokenId });
    // }

    await comic.save();
    return comic;
  }

  async deleteComic(id: string) {
    return comicRepository.deleteById(id);
  }
}

export const comicService = new ComicService();
