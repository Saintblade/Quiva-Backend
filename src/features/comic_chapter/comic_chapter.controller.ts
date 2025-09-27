import { Request, Response } from "express";
import { chapterService } from "./comic_chapter.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";

export const chapterController = {
  async create(req: Request, res: Response) {
    try {
      const chapter = await chapterService.createChapter(req.body);
      return ResponseHandler(res, 201, "Comic Chatper Created Successfull", {
        chapter,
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
      res.json(chapter);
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
