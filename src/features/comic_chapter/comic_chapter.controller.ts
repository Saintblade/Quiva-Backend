import { Request, Response } from "express";
import { chapterService } from "./comic_chapter.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import CloudinaryService from "../../lib/claudinary";
import { pageService } from "../comic_page/comic_page.service";
import mongoose, { Types, ObjectId } from "mongoose";
import { PageContentType } from "../comic_page/comic_page.type";
import { AuthRequest } from "../../middleware/auth";
export const chapterController = {
  async create(req: AuthRequest, res: Response) {
    try {
      if (!req._id) return ErrorHandler(res, "Unauthorized", 401);

      const creatorId = new mongoose.Types.ObjectId(req._id).toString();
      const { comicId, chapterNumber, title, pages } = req.body;
      const uploadedFiles = (req.files as Express.Multer.File[]) || [];
      const pageData = Array.isArray(pages) ? pages : JSON.parse(pages);
      const filePaths: string[] = uploadedFiles.map((f) => f.path);
      const chapter = await chapterService.createChapter(
        { comicId, chapterNumber, title, pages: pageData },
        creatorId,
        filePaths
      );

      return ResponseHandler(res, 201, "Comic Chapter Created Successfully", {
        chapter,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message || "Failed to create chapter", 400);
    }
  },
  async getAll(req: Request, res: Response) {
    try {
      const { limit = 20, skip = 0 } = req.query;
      const chapters = await chapterService.getAllChapters(
        Number(limit),
        Number(skip)
      );
      ResponseHandler(res, 200, "All Comic Chatper ", {
        chapters,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
  async getOne(req: Request, res: Response) {
    try {
      const chapter = await chapterService.getChapterById(req.params.id);
      return ResponseHandler(res, 200, "Single Comic Chatper ", {
        chapter,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getByComic(req: Request, res: Response) {
    try {
      const chapters = await chapterService.getChaptersByComic(
        req.params.comicId
      );
      return ResponseHandler(res, 200, "Comic Chatper ", {
        chapters,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async update(req: Request, res: Response) {
    try {
      const chapter = await chapterService.updateChapter(
        req.params.id,
        req.body
      );
      return ResponseHandler(res, 200, "Comic Chatper Update Successfull ", {
        chapter,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await chapterService.deleteChapter(req.params.id);
      return ResponseHandler(res, 204, "Chapter deleted");
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
};
