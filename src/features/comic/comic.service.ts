import mongoose, { FilterQuery } from "mongoose";
import CloudinaryService from "../../lib/claudinary";
import { comicRepository } from "./comic.repository";
import {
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

/**
 * Interface for comic filtering options
 */
interface ComicFilters {
  search?: string;
  genre?: string | string[];
  publishType?: PublishType | string;
  status?: string;
  tags?: string | string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  creatorId?: string;
}

/**
 * Standardized pagination result interface
 */
interface PaginationResult<T> {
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

class ComicService {

  private normalizePublishType(publishType?: string): PublishType {
    if (!publishType) return PublishType.FREE;
    const lower = publishType.toLowerCase();
    return lower === "nft" ? PublishType.NFT : PublishType.FREE;
  }

  private buildComicQuery(filters: ComicFilters): FilterQuery<IComicDocument> {
    const query: FilterQuery<IComicDocument> = {};

    // Search by title or description (case-insensitive regex)
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } }
      ];
    }

    // Filter by genre (single or multiple using $in operator)
    if (filters.genre) {
      const genres = Array.isArray(filters.genre) ? filters.genre : [filters.genre];
      query.genre = { $in: genres };
    }

    // Filter by publish type (free or nft)
    if (filters.publishType) {
      const normalizedType = this.normalizePublishType(filters.publishType);
      query.publishType = normalizedType;
    }

    // Filter by status (draft, published, archived, etc.)
    if (filters.status) {
      query.status = filters.status;
    }

    // Filter by tags (single or multiple using $in operator)
    if (filters.tags) {
      const tagList = Array.isArray(filters.tags) ? filters.tags : [filters.tags];
      query.tags = { $in: tagList };
    }

    // Filter by creator ID
    if (filters.creatorId) {
      query.creatorId = new mongoose.Types.ObjectId(filters.creatorId);
    }

    return query;
  }

  /**
   * Get sort options for MongoDB query
   */
  private getSortOptions(sortBy?: string, sortOrder?: 'asc' | 'desc'): any {
    const validSortFields = [
      'createdAt', 
      'updatedAt', 
      'publishedAt', 
      'views', 
      'likes', 
      'title',
      'totalPages'
    ];
    
    const sortField = validSortFields.includes(sortBy || '') ? sortBy : 'createdAt';
    const order = sortOrder === 'asc' ? 1 : -1;
    
    return { [sortField as string]: order };
  }

  /**
   * Create a new comic with basic information
   */
  async createComic(data: TComicCreateInput, filePath?: string) {
    const { creatorId, nftDetails, publishType, ...rest } = data;

    const normalizedPublishType = this.normalizePublishType(publishType);

    // Upload cover image if provided
    let coverUrl = data.coverImage;
    if (filePath) {
      const upload = await CloudinaryService.uploadSingleImage(filePath);
      coverUrl = upload.secure_url;
    }

    const payload: any = {
      ...rest,
      coverImage: coverUrl,
      publishType: normalizedPublishType,
    };

    // Remove price for free comics
    if (normalizedPublishType === PublishType.FREE) {
      delete payload.price;
    }

    const comic = await comicRepository.create(payload);

    // Create NFT if publish type is NFT
    if (normalizedPublishType === PublishType.NFT) {
      if (!nftDetails?.price) {
        throw new Error("Price is required for NFT comics");
      }

      const nft = await nftService.create({
        ...nftDetails,
        comicId: comic._id,
        mintStatus: MintStatus.PENDING,
      });

      comic.nftId = nft._id;
      await comic.save();
    }

    return comic;
  }

  /**
   * Create a full comic with chapters and pages (with transaction)
   */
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

    const session = await comicRepository.startTransaction();

    try {
      // Upload cover image
      let coverUrl = coverImage;
      if (file?.path) {
        const upload = await CloudinaryService.uploadSingleImage(file.path);
        coverUrl = upload.secure_url;
      }

      // Create comic document
      const comicDoc = await comicRepository.createWithSession(
        { ...rest, coverImage: coverUrl, publishType: normalizedPublishType },
        session
      );

      // Create NFT if applicable
      if (normalizedPublishType === PublishType.NFT) {
        if (!nftDetails?.price) {
          throw new Error("Price is required for NFT comics");
        }

        const nft = await nftService.create({
          ...nftDetails,
          comicId: comicDoc._id,
          mintStatus: MintStatus.PENDING,
        });

        comicDoc.nftId = nft._id;
        await comicDoc.save();
      }

      let totalPages = 0;
      const chapterIds: mongoose.Types.ObjectId[] = [];

      // Create chapters and pages
      for (const chapter of chapters || []) {
        const chapterDoc = await chapterRepository.createWithSession(
          {
            comicId: comicDoc._id,
            chapterNumber: chapter.chapterNumber,
            title: chapter.title,
          },
          session
        );

        const pageIds: mongoose.Types.ObjectId[] = [];

        // Create pages for each chapter
        for (const page of chapter.pages || []) {
          let pageImageUrl = page.imageUrl;

          // Upload page image if it's an image type
          if (page.contentType === PageContentType.IMAGE && page.imageUrl) {
            const upload = await CloudinaryService.uploadSingleImage(
              page.imageUrl
            );
            pageImageUrl = upload.secure_url;
          }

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

        // Update chapter with page references
        chapterDoc.pages = pageIds as any;
        await chapterRepository.saveWithSession(chapterDoc, session);
        chapterIds.push(chapterDoc._id);
      }

      // Update comic with chapter references and total pages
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

  /**
   * Get comics by user ID with filters and pagination
   */
  async getComicsByUser(
    userId: string, 
    limit = 20, 
    skip = 0,
    filters: Omit<ComicFilters, 'creatorId'> = {}
  ): Promise<PaginationResult<IComicDocument>> {
    // Build query with user ID filter
    const query = this.buildComicQuery({ ...filters, creatorId: userId });
    const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);

    // Execute query using repository method
    const comics = await comicRepository.findUserComicsWithSort(
      query,
      sortOptions,
      limit,
      skip
    );

    // Get total count for pagination
    const total = await comicRepository.count(query);

    return {
      data: comics,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + comics.length < total,
        currentPage: Math.floor(skip / limit) + 1,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get a single comic by ID with full details (chapters, pages, NFT info)
   */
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

  /**
   * Get all comics with filters, search, sorting, and pagination
   */
  async getComics(
    limit = 20, 
    skip = 0, 
    filters: ComicFilters = {}
  ): Promise<PaginationResult<IComicDocument>> {
    // Build query from filters
    const query = this.buildComicQuery(filters);
    const sortOptions = this.getSortOptions(filters.sortBy, filters.sortOrder);

    // Execute query with sorting and population
    const comics = await comicRepository.findWithSort(
      query,
      sortOptions,
      limit,
      skip,
      "creatorId"
    );

    // Get total count for pagination metadata
    const total = await comicRepository.count(query);

    return {
      data: comics,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + comics.length < total,
        currentPage: Math.floor(skip / limit) + 1,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Update comic cover image
   */
  async updateCover(id: string, filePath?: string) {
    if (!filePath) return comicRepository.findById(id);
    
    const upload = await CloudinaryService.uploadSingleImage(filePath);
    return comicRepository.updateById(id, { coverImage: upload.secure_url });
  }

  /**
   * Update comic basic information
   */
  async updateComic(id: string, data: Partial<TComicCreate>) {
    const comic = await comicRepository.findById(id);
    if (!comic) throw new Error("Comic not found");

    // Update basic fields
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

    // Update NFT details if comic is NFT type
    if (comic.publishType === PublishType.NFT && data.nftDetails) {
      const nftIdStr = new mongoose.Types.ObjectId(comic.nftId).toString();
      await nftService.updateByNftById(nftIdStr, data.nftDetails);
    }
    
    await comic.save();
    return comic;
  }

  /**
   * Delete a comic by ID
   */
  async deleteComic(id: string) {
    return comicRepository.deleteById(id);
  }
}

export const comicService = new ComicService();