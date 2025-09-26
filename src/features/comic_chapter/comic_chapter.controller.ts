import { Request, Response } from "express";
import { chapterService } from "./comic_chapter.service";

export const chapterController = {
  async create(req: Request, res: Response) {
    try {
      const chapter = await chapterService.createChapter(req.body);
      res.status(201).json(chapter);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async getOne(req: Request, res: Response) {
    try {
      const chapter = await chapterService.getChapterById(req.params.id);
      res.json(chapter);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async getByComic(req: Request, res: Response) {
    try {
      const chapters = await chapterService.getChaptersByComic(req.params.comicId);
      res.json(chapters);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const chapter = await chapterService.updateChapter(req.params.id, req.body);
      res.json(chapter);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await chapterService.deleteChapter(req.params.id);
      res.json({ message: "Chapter deleted" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
};
