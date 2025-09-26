import { Request, Response } from "express";
import { comicService } from "./comic.service";

export const comicController = {
  async create(req: Request, res: Response) {
    try {
      // const filePath = req.file?.path;
      // const filePath = req.file as { [fieldname: string]: Express.Multer.File[] };
      // const filePath = req.files as { [fieldname: string]: Express.Multer.File };
      const file = req.file as Express.Multer.File | undefined;
      const filePath = file?.path;
      const comic = await comicService.createComic(req.body, filePath);
      res.status(201).json(comic);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async getOne(req: Request, res: Response) {
    try {
      const comic = await comicService.getComicById(req.params.id);
      if (!comic) return res.status(404).json({ message: "Comic not found" });
      res.json(comic);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const limit = Number(req.query.limit) || 20;
      const skip = Number(req.query.skip) || 0;
      const comics = await comicService.getComics(limit, skip);
      res.json(comics);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const comic = await comicService.updateComic(req.params.id, req.body);
      res.json(comic);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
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
      res.json(comic);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await comicService.deleteComic(req.params.id);
      res.json({ message: "Comic deleted" });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  },
};
