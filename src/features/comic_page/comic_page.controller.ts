import { Request, Response } from "express";
import { pageService } from "./comic_page.service";
import { ErrorHandler } from "../../error/ResponseHandler";

export const pageController = {
  async create(req: Request, res: Response) {
    try {
      const page = await pageService.createPage(req.body);
      res.status(201).json(page);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async upload(req: Request, res: Response) {
    try {
      const files = req.files as Express.Multer.File[];
      const filePaths = files.map((f) => f.path);

      const pages = await pageService.uploadPages(
        req.params.chapterId,
        filePaths
      );

      res.status(201).json(pages);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getOne(req: Request, res: Response) {
    try {
      const page = await pageService.getPageById(req.params.id);
      if (!page) return res.status(404).json({ message: "Page not found" });
      res.json(page);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getByChapter(req: Request, res: Response) {
    try {
      const pages = await pageService.getPagesByChapter(req.params.chapterId);
      res.json(pages);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async update(req: Request, res: Response) {
    try {
      const page = await pageService.updatePage(req.params.id, req.body);
      res.json(page);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await pageService.deletePage(req.params.id);
      res.json({ message: "Page deleted" });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
};
