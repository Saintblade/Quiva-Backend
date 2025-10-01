import { Request, Response } from "express";
import { chapterService } from "./comic_chapter.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import CloudinaryService from "../../lib/claudinary";
import { pageService } from "../comic_page/comic_page.service";
import { Types, ObjectId } from "mongoose";
import { PageContentType } from "../comic_page/comic_page.type";
export const chapterController = {
  async create(req: Request, res: Response) {
    try {
      const { comicId, chapterNumber, title, pages } = req.body;
      const chapter = await chapterService.createChapter({
        comicId,
        chapterNumber,
        title,
      });

      const pageIds: Types.ObjectId[] = [];
      const uploadedFiles = (req.files as Express.Multer.File[]) || [];

      if (pages && pages.length > 0) {
        console.log({ pages });
        for (let i = 0; i < pages.length; i++) {
          const pageData = JSON.parse(pages[i]);
          console.log({ pageData });
          let imageUrl = pageData.imageUrl;

          if (
            pageData.contentType === PageContentType.IMAGE &&
            uploadedFiles[i]
          ) {
            const uploadResult = await CloudinaryService.uploadSingleImage(
              uploadedFiles[i].path
            );
            imageUrl = uploadResult.secure_url;
          }

          const pageDoc = await pageService.createPage({
            chapterId: chapter._id,
            pageNumber: pageData.pageNumber,
            contentType: pageData.contentType,
            imageUrl,
            textContent: pageData.textContent,
            designTemplate: pageData.designTemplate,
          });

          pageIds.push(pageDoc._id);
        }

        await chapterService.updateChapter(chapter._id.toString(), {
          pages: pageIds,
        });
      }

      const fullChapter = await chapterService.getChapterById(
        chapter._id.toString()
      );
      return ResponseHandler(res, 201, "Comic Chapter Created Successfully", {
        chapter: fullChapter,
      });
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
  async getAll(req: Request, res: Response) {
    try {
      const { limit = 20, skip = 0 } = req.query;
      const chapters = await chapterService.getAllChapters(
        Number(limit),
        Number(skip)
      );
      res.json(chapters);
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
