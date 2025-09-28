import { Request, Response } from "express";
import { comicService } from "./comic.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import { AuthRequest } from "../../middleware/auth";
import mongoose from "mongoose";
import { TComicCreate } from "./comic.type";

export const comicController = {
  async create(req: AuthRequest, res: Response) {
    try {
      const creatorId = req._id;
      const file = req.file as Express.Multer.File | undefined;

      const comicData = req.body.comicData
        ? JSON.parse(req.body.comicData)
        : req.body;

      const comic = await comicService.createComic(
        { creatorId, ...comicData },
        file?.path
      );

      return ResponseHandler(res, 201, "Comic created successfully", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async createFullComic(req: AuthRequest, res: Response) {
    try {
      if (!req._id) return res.status(401).json({ message: "Unauthorized" });

      const creatorId = new mongoose.Types.ObjectId(req._id);
      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;

      // const coverFile = files?.coverImage?.[0];
      const coverFile = files?.coverImage?.[0];
      const pageFiles = files?.pages || [];

      
      let chapters: any[] = [];
      if (req.body.chapters) {
        try {
          chapters = JSON.parse(req.body.chapters);
        } catch (err) {
          return res.status(400).json({ message: "Invalid chapters JSON" });
        }
      }

      // const pageFiles = files?.pages;
      if (pageFiles && chapters.length) {
        let fileIndex = 0;
        for (const chapter of chapters) {
          if (!chapter.pages) continue;
          for (let i = 0; i < chapter.pages.length; i++) {
            const page = chapter.pages[i];
            if (page.contentType === "image" && pageFiles[fileIndex]) {
              page.imageUrl = pageFiles[fileIndex].path;
              fileIndex++;
            }
          }
        }
      }

      const comicData: TComicCreate = {
        creatorId,
        title: req.body.title,
        description: req.body.description,
        genre: Array.isArray(req.body.genre)
          ? req.body.genre
          : [req.body.genre],
        tags: Array.isArray(req.body.tags) ? req.body.tags : [req.body.tags],
        status: req.body.status || "draft",
        publishType: req.body.publishType || "free",
        price: req.body.price || 0,
        nftDetails: req.body.nftDetails || null,
        chapters,
      };

      const comic = await comicService.createFullComic(comicData, coverFile);

      return ResponseHandler(res, 201, "Full comic created successfully", {
        comic,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getComicsByUser(req: AuthRequest, res: Response) {
    try {
      const userId = req._id;
      const limit = Number(req.query.limit) || 20;
      const skip = Number(req.query.skip) || 0;

      const comics = await comicService.getComicsByUser(userId!, limit, skip);
      return ResponseHandler(res, 200, "Comics by user fetched successfully", {
        comics,
      });
    } catch (error: any) {
      ErrorHandler(res, error.message, 400);
    }
  },

  async getOne(req: Request, res: Response) {
    try {
      const comic = await comicService.getComicById(req.params.id);
      if (!comic) return res.status(404).json({ message: "Comic not found" });
      return ResponseHandler(res, 200, "Single comic fetched", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const limit = Number(req.query.limit) || 20;
      const skip = Number(req.query.skip) || 0;

      const comics = await comicService.getComics(limit, skip);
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
