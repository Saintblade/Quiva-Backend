import { Request, Response } from "express";
import { pageService } from "./comic_page.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import mongoose from "mongoose";

export const pageController = {
  async create(req: Request, res: Response) {
    try {
      const {
        chapterId,
        pageNumber,
        contentType,
        textContent,
        designTemplate,
      } = req.body;
      console.log({ req: req.body });
      const chapter_id = new mongoose.Types.ObjectId(chapterId as string);
      const file = req.file ? req.file.path : undefined;

      const page = await pageService.createSinglePage({
        chapterId: chapter_id,
        pageNumber,
        contentType,
        textContent,
        designTemplate,
        filePath: file,
      });

      return ResponseHandler(res, 201, "Page created successfully", { page });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async upload(req: Request, res: Response) {
    try {
      const chapterId = req.params.chapterId;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return ErrorHandler(res, "No files uploaded", 400);
      }

      const chapter_id = new mongoose.Types.ObjectId(chapterId);
      const filePaths = files.map((f) => f.path);

      const pages = await pageService.createMultiplePages(
        chapter_id.toString(),
        filePaths
      );

      return ResponseHandler(res, 201, "Pages uploaded successfully", {
        pages,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async getOne(req: Request, res: Response) {
    try {
      const page = await pageService.getPageById(req.params.id);
      if (!page) return ErrorHandler(res, "Page not found", 404);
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
      const { contentType, textContent, designTemplate } = req.body;
      const file = req.file ? req.file.path : undefined;

      const page = await pageService.updatePageWithUpload(
        req.params.id,
        { contentType, textContent, designTemplate },
        file
      );

      return ResponseHandler(res, 200, "Page updated successfully", { page });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async delete(req: Request, res: Response) {
    try {
      await pageService.deletePage(req.params.id);
      return ResponseHandler(res, 200, "Page deleted successfully");
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
};
