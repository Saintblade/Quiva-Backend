import mongoose, { FilterQuery, SortOrder } from "mongoose";
import CloudinaryService from "../../lib/claudinary";
import { comicRepository } from "./comic.repository";
import {
  ComicFilters,
  IComic,
  IComicDocument,
  PublishType,
  TComicCreate,
  TComicCreateInput,
} from "./comic.type";
import { chapterRepository } from "../comic_chapter/comic_chapter.repository";
import { pageRepository } from "../comic_page/comic_page.repository";
import { PageContentType } from "../comic_page/comic_page.type";
import { nftService } from "../nft/nft.service";
import { MintStatus } from "../nft/nft.type";
import PinataService from "../../lib/pinata";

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

    const normalizedPublishType = this.normalizePublishType(publishType);
    if (normalizedPublishType === PublishType.NFT && !nftDetails?.price) {
      throw new Error("Price is required for NFT comics");
    }

    let coverUrl = data.coverImage;
    if (filePath) {
      const upload = await PinataService.uploadFile(filePath);
      // const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.url;
      // coverUrl = upload.secure_url;
    }

    const payload: any = {
      ...rest,
      coverImage: coverUrl,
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
      if (!nftDetails?.price) {
        throw new Error("Price is required for NFT comics");
      }

      const nft = await nftService.create({
        ...nftDetails,
        comicId: comic._id,
        mintStatus: MintStatus.PENDING,
        price: nftDetails?.price,
      });

      comic.nftId = nft._id;
      await comic.save();
    }

    return comic;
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

    const normalizedPublishType = this.normalizePublishType(publishType);
    if (normalizedPublishType === PublishType.NFT && !nftDetails?.price) {
      throw new Error("Price is required for NFT comics");
    }

    const session = await comicRepository.startTransaction();

    try {
      let coverUrl = coverImage;
      console.log({ file });
      if (file?.path) {
        const uploads = await PinataService.uploadMultipleFiles([file.path]);
        coverUrl = uploads[0].url;
      }

      const comicDoc = await comicRepository.createWithSession(
        {
          ...rest,
          coverImage: coverUrl,
          publishType: normalizedPublishType,
          creatorId,
          genre: this.normalizeArrayField(data.genre),
          tags: this.normalizeArrayField(data.tags),
        },
        session
      );

      if (normalizedPublishType === PublishType.NFT) {
        if (!nftDetails?.price) {
          throw new Error("Price is required for NFT comics");
        }

        const nft = await nftService.create({
          ...nftDetails,
          comicId: comicDoc._id,
          mintStatus: MintStatus.PENDING,
          price: nftDetails.price,
        });

        comicDoc.nftId = nft._id;
        await comicDoc.save();
      }

      let totalPages = 0;
      const chapterIds: mongoose.Types.ObjectId[] = [];

      for (const chapter of chapters || []) {
        const chapterDoc = await chapterRepository.createWithSession(
          {
            comicId: comicDoc._id,
            chapterNumber: chapter.chapterNumber,
            title: chapter.title,
          },
          session
        );

        const imageFilePaths: string[] = [];
        const pageMap: { [filePath: string]: any } = {};

        for (const page of chapter.pages || []) {
          if (page.contentType === PageContentType.IMAGE && page.imageUrl) {
            imageFilePaths.push(page.imageUrl);
            pageMap[page.imageUrl] = page;
          }
        }

        const uploadedFiles =
          imageFilePaths.length > 0
            ? await PinataService.uploadMultipleFiles(imageFilePaths, true)
            : [];

        const uploadedUrlMap = uploadedFiles.reduce((acc, item, index) => {
          acc[imageFilePaths[index]] = item.url;
          return acc;
        }, {} as Record<string, string>);

        const pageIds: mongoose.Types.ObjectId[] = [];

        for (const page of chapter.pages || []) {
          const pageImageUrl =
            page.contentType === PageContentType.IMAGE && page.imageUrl
              ? uploadedUrlMap[page.imageUrl] || page.imageUrl
              : page.imageUrl;

          const pageDoc = await pageRepository.createWithSession(
            {
              chapterId: chapterDoc._id,
              pageNumber: page.pageNumber,
              contentType: page.contentType,
              imageUrl: pageImageUrl,
              textContent: page.textContent,
              designTemplate: page.designTemplate,
            },
            session
          );

          pageIds.push(pageDoc._id);
          totalPages++;
        }

        chapterDoc.pages = pageIds as any;
        await chapterRepository.saveWithSession(chapterDoc, session);
        chapterIds.push(chapterDoc._id);
      }

      comicDoc.chapters = chapterIds as any;
      comicDoc.totalPages = totalPages;
      await comicRepository.saveWithSession(comicDoc, session);

      await session.commitTransaction();
      session.endSession();

      return comicDoc;
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }

  // async createFullComic(data: TComicCreateInput, file?: Express.Multer.File) {
  //   const {
  //     creatorId,
  //     chapters,
  //     nftDetails,
  //     coverImage,
  //     publishType,
  //     ...rest
  //   } = data;

  //   const normalizedPublishType = this.normalizePublishType(publishType);
  //   if (normalizedPublishType === PublishType.NFT && !nftDetails?.price) {
  //     throw new Error("Price is required for NFT comics");
  //   }

  //   const session = await comicRepository.startTransaction();

  //   try {
  //     let coverUrl = coverImage;
  //     console.log({ file });
  //     if (file?.path) {
  //       // const upload = await CloudinaryService.uploadSingleImage(file.path);
  //       // coverUrl = upload.secure_url;
  //       const upload = await PinataService.uploadFile(file.path);
  //       // const upload = await CloudinaryService.uploadSingleImage(filePath);
  //       coverUrl = upload.url;
  //     }

  //     const comicDoc = await comicRepository.createWithSession(
  //       {
  //         ...rest,
  //         coverImage: coverUrl,
  //         publishType: normalizedPublishType,
  //         creatorId,
  //         genre: this.normalizeArrayField(data.genre),
  //         tags: this.normalizeArrayField(data.tags),
  //       },
  //       session
  //     );

  //     if (normalizedPublishType === PublishType.NFT) {
  //       if (!nftDetails?.price) {
  //         throw new Error("Price is required for NFT comics");
  //       }

  //       const nft = await nftService.create({
  //         ...nftDetails,
  //         comicId: comicDoc._id,
  //         mintStatus: MintStatus.PENDING,
  //         price: nftDetails?.price,
  //       });

  //       comicDoc.nftId = nft._id;
  //       await comicDoc.save();
  //     }

  //     let totalPages = 0;
  //     const chapterIds: mongoose.Types.ObjectId[] = [];

  //     for (const chapter of chapters || []) {
  //       const chapterDoc = await chapterRepository.createWithSession(
  //         {
  //           comicId: comicDoc._id,
  //           chapterNumber: chapter.chapterNumber,
  //           title: chapter.title,
  //         },
  //         session
  //       );

  //       const pageIds: mongoose.Types.ObjectId[] = [];

  //       for (const page of chapter.pages || []) {
  //         let pageImageUrl = page.imageUrl;

  //         if (page.contentType === PageContentType.IMAGE && page.imageUrl) {
  //           // const upload = await CloudinaryService.uploadSingleImage(
  //           //   page.imageUrl
  //           // );
  //           // pageImageUrl = upload.secure_url;
  //           const upload = await PinataService.uploadFile(page.imageUrl);
  //           // const upload = await CloudinaryService.uploadSingleImage(filePath);
  //           // coverUrl = upload.url;
  //           pageImageUrl = upload.url;
  //         }

  //         const pageDoc = await pageRepository.createWithSession(
  //           {
  //             chapterId: chapterDoc._id,
  //             pageNumber: page.pageNumber,
  //             contentType: page.contentType,
  //             imageUrl: pageImageUrl,
  //             textContent: page.textContent,
  //             designTemplate: page.designTemplate,
  //           },
  //           session
  //         );

  //         pageIds.push(pageDoc._id);
  //         totalPages++;
  //       }

  //       chapterDoc.pages = pageIds as any;
  //       await chapterRepository.saveWithSession(chapterDoc, session);
  //       chapterIds.push(chapterDoc._id);
  //     }

  //     comicDoc.chapters = chapterIds as any;
  //     comicDoc.totalPages = totalPages;
  //     await comicRepository.saveWithSession(comicDoc, session);

  //     await session.commitTransaction();
  //     session.endSession();

  //     return comicDoc;
  //   } catch (err) {
  //     await session.abortTransaction();
  //     session.endSession();
  //     throw err;
  //   }
  // }

  async getComicsByUser(
    userId: string,
    limit = 20,
    skip = 0,
    filters: Omit<ComicFilters, "creatorId"> = {}
  ) {
    const query = this.buildComicQuery({ ...filters, creatorId: userId });
    console.log({ getComicsByUser_query: JSON.stringify(query) });

    const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);
    const comics = await comicRepository.getAll(
      undefined,
      { creatorId: userId, ...query },
      [{ path: "creatorId", select: "username avatar" }],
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

  async getComicById(id: string) {
    return comicRepository.findById(id, [
      { path: "creatorId", select: "username avatar" },
      { path: "nftId" },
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

  async getComics(limit = 20, skip = 0, filters: ComicFilters = {}) {
    const query = this.buildComicQuery(filters);
    console.log({ getComics_query: JSON.stringify(query) });
    const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);

    const comics = await comicRepository.getAll(
      undefined,
      { ...query },
      [
        { path: "creatorId", select: "username avatar" },
        { path: "nftId" },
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
  async updateCover(id: string, filePath?: string) {
    if (!filePath) return comicRepository.findById(id); // nothing to update
    const upload = await PinataService.uploadFile(filePath);
    // const upload = await CloudinaryService.uploadSingleImage(filePath);
    // coverUrl = upload.url;
    // pageImageUrl = upload.url;

    // const upload = await CloudinaryService.uploadSingleImage(filePath);
    return comicRepository.updateById(id, { coverImage: upload.url });
    // return comicRepository.updateById(id, { coverImage: upload.secure_url });
  }

  async updateComic(id: string, data: Partial<TComicCreate>) {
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

    if (comic.publishType === PublishType.NFT && data.nftDetails) {
      const nftIdStr = new mongoose.Types.ObjectId(comic.nftId).toString();
      await nftService.updateByNftById(nftIdStr, data.nftDetails);
    }
    await comic.save();
    return comic;
  }

  async deleteComic(id: string) {
    return comicRepository.deleteById(id);
  }
}

export const comicService = new ComicService();
