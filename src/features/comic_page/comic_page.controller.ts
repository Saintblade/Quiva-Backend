import { Request, Response } from "express";
import { pageService } from "./comic_page.service";
import { ErrorHandler } from "../../error/ResponseHandler";
import CloudinaryService from "../../lib/claudinary";
import { PageContentType } from "./comic_page.type";
import mongoose from "mongoose";

export const pageController = {
  async create(req: Request, res: Response) {
    try {
      const {
        // chapterId,
        chapterId,
        pageNumber,
        contentType,
        textContent,
        designTemplate,
      } = req.body;
      let imageUrl: string | undefined = undefined;

      if (contentType === "image" && req.file) {
        const uploadResult = await CloudinaryService.uploadSingleImage(
          req.file.path
        );
        imageUrl = uploadResult.secure_url;
      }

      const page = await pageService.createPage({
        chapterId,
        pageNumber,
        contentType,
        imageUrl,
        textContent,
        designTemplate,
      });

      res.status(201).json(page);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  async upload(req: Request, res: Response) {
    try {
      const chapterId = req.params.chapterId;
      const files = req.files as Express.Multer.File[];
      const chapter_id = new mongoose.Types.ObjectId(chapterId);
      if (!files || files.length === 0) {
        throw new Error("No files uploaded");
      }

      const pages = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const uploadResult = await CloudinaryService.uploadSingleImage(
          file.path
        );

        const page = await pageService.createPage({
          chapterId: chapter_id,
          pageNumber: i + 1,
          contentType: PageContentType.IMAGE,
          imageUrl: uploadResult.secure_url,
        });

        pages.push(page);
      }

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
      const { contentType, textContent, designTemplate } = req.body;
      let imageUrl: string | undefined;

      if (contentType === "image" && req.file) {
        const uploadResult = await CloudinaryService.uploadSingleImage(
          req.file.path
        );
        imageUrl = uploadResult.secure_url;
      }

      const page = await pageService.updatePage(req.params.id, {
        contentType,
        textContent,
        designTemplate,
        imageUrl,
      });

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
