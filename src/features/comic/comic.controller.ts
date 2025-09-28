import { Request, Response } from "express";
import { comicService } from "./comic.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import { AuthRequest } from "../../middleware/auth";

export const comicController = {
  async create(req: AuthRequest, res: Response) {
    try {
      const creatorId = req._id;
      const file = req.file as Express.Multer.File | undefined;
      const filePath = file?.path;
      const comic = await comicService.createComic(
        { creatorId, ...req.body },
        filePath
      );
      return ResponseHandler(res, 201, "Comic Created Successfull", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async createFullComic(req: AuthRequest, res: Response) {
    try {
      const creatorId = req._id;
      const comic = await comicService.createFullComic({
        creatorId,
        ...req.body,
      });
      res.status(201).json({ message: "Comic created successfully", comic });
      return ResponseHandler(res, 200, "Comic created successfully", { comic });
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
      return ErrorHandler(res, error.message, 400);
    }
  },
  async getOne(req: Request, res: Response) {
    try {
      const comic = await comicService.getComicById(req.params.id);
      if (!comic) return res.status(404).json({ message: "Comic not found" });
      return ResponseHandler(res, 200, "Single Comic ", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const limit = Number(req.query.limit) || 20;
      const skip = Number(req.query.skip) || 0;
      const comics = await comicService.getComics(limit, skip);
      return ResponseHandler(res, 201, "All Comic ", { comics });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async update(req: Request, res: Response) {
    try {
      const comic = await comicService.updateComic(req.params.id, req.body);
      return ResponseHandler(res, 200, "Comic Update Successfull", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async updateCover(req: Request, res: Response) {
    try {
      if (!req.file)
        return res.status(400).json({ message: "No file uploaded" });
      const comic = await comicService.updateCover(
        req.params.id,
        req.file.path
      );
      return ResponseHandler(res, 200, "Comic Update Successfull", { comic });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await comicService.deleteComic(req.params.id);
      return ResponseHandler(res, 200, "Comic Deleted Successfull");
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
};
