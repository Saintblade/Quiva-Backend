import { Request, Response } from "express";
import { comicService } from "./comic.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import { AuthRequest } from "../../middleware/auth";
import mongoose from "mongoose";
import { TComicCreate, TComicCreateInput } from "./comic.type";
import { PageContentType } from "../comic_page/comic_page.type";

export const comicController = {
  async create(req: AuthRequest, res: Response) {
    try {
      if (!req._id) return ErrorHandler(res, "Unauthorized", 401);

      const creatorId = new mongoose.Types.ObjectId(req._id);
      console.log({ creatorId });
      const file = req.file as Express.Multer.File | undefined;

      const comicData: TComicCreateInput = req.body.comicData
        ? JSON.parse(req.body.comicData)
        : req.body;

      const comic = await comicService.createComic(
        { ...comicData, creatorId },
        file?.path
      );

      return ResponseHandler(res, 201, "Comic created successfully", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async createFullComic(req: AuthRequest, res: Response) {
    try {
      if (!req._id) return ErrorHandler(res, "Unauthorized", 401);

      const creatorId = new mongoose.Types.ObjectId(req._id);
      console.log({ creatorId });
      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;

      const coverFile = files?.coverImage?.[0];
      const pageFiles = files?.pages || [];

      if (!pageFiles.length) {
        return ErrorHandler(res, "At least one page image is required", 400);
      }
      console.log({ body: req.body });
      const comicData: TComicCreateInput = req.body.comicData
        ? JSON.parse(req.body.comicData)
        : req.body;

      if (!comicData.chapters) {
        comicData.chapters = [
          {
            chapterNumber: 1,
            title: "Chapter 1",
            pages: pageFiles.map((file, index) => ({
              pageNumber: index + 1,
              contentType: PageContentType.IMAGE,
              imageUrl: file.path,
            })),
          },
        ];
      }

      comicData.creatorId = creatorId;
      console.log({ comicData });
      const comic = await comicService.createFullComic(
        comicData,
        coverFile || pageFiles[0]
      );

      return ResponseHandler(res, 201, "Comic created successfully", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
  async getComicsByUser(req: AuthRequest, res: Response) {
    try {
      const userId = req._id;
      const limit = Number(req.query.limit) || 50;
      const skip = Number(req.query.skip) || 0;

      const comics = await comicService.getComicsByUser(userId!, limit, skip);
      return ResponseHandler(res, 200, "Comics by user fetched successfully", {
        comics,
      });
    } catch (error: any) {
      ErrorHandler(res, error.message, 400);
    }
  },

  async getOne(req: AuthRequest, res: Response) {
    try {
      const comicId = req.params.comicId;
      const userId = req._id as string;
      const comic = await comicService.getComicById(comicId, userId);
      if (!comic) return res.status(404).json({ message: "Comic not found" });
      return ResponseHandler(res, 200, "Single comic fetched", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
  async getOneByPreview(req: Request, res: Response) {
    try {
      const { comicId } = req.params;
      const comic = await comicService.getComicPreviewById(comicId);
      if (!comic) return res.status(404).json({ message: "Comic not found" });

      return ResponseHandler(res, 200, "Comic preview fetched", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
  async getPaidComicById(req: AuthRequest, res: Response) {
    try {
      const userId = new mongoose.Types.ObjectId(req._id).toString();
      const { comicId } = req.params;
      const comic = await comicService.getPaidComicById(comicId, userId);
      if (!comic) return res.status(404).json({ message: "Comic not found" });

      return ResponseHandler(res, 200, "Comic preview fetched", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const limit = Number(req.query.limit) || 200;
      const skip = Number(req.query.skip) || 0;

      const search = req.query.search as string | undefined;
      const genre = req.query.genre as string | string[] | undefined;
      const publishType = req.query.publishType as string | undefined;
      const status = req.query.status as string | undefined;
      const tags = req.query.tags as string | string[] | undefined;

      const sortBy = req.query.sortBy as string | undefined;
      const sortOrder = req.query.sortOrder as "asc" | "desc" | undefined;

      const comics = await comicService.getComics(limit, skip, {
        genre,
        publishType,
        search,
        sortBy,
        sortOrder,
        status,
        tags,
      });
      return ResponseHandler(res, 200, "All comics fetched", { comics });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async update(req: Request, res: Response) {
    try {
      const comic = await comicService.updateComic(req.params.id, req.body);
      return ResponseHandler(res, 200, "Comic updated successfully", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
  async updateTokenId(req: Request, res: Response) {
    try {
      const { comicId } = req.params;
      const { tokenId } = req.body;
      const comic = await comicService.updateTokenId(comicId, tokenId);
      return ResponseHandler(res, 200, "Comic updated successfully", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async updateCover(req: Request, res: Response) {
    try {
      if (!req.file) return ErrorHandler(res, "No file uploaded", 400);

      const comic = await comicService.updateCover(
        req.params.id,
        req.file.path
      );
      return ResponseHandler(res, 200, "Comic cover updated successfully", {
        comic,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await comicService.deleteComic(req.params.id);
      return ResponseHandler(res, 200, "Comic deleted successfully");
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
};
