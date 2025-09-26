import { Router } from "express";
import { pageController } from "./comic_page.controller";
import MulterService from "../../lib/multer";

const router = Router();
router.post("/", pageController.create);

router.post(
  "/upload/:chapterId",
  MulterService.uploadMultiple("pages", 20),
  pageController.upload
);

router.get("/:id", pageController.getOne);

router.get("/chapter/:chapterId", pageController.getByChapter);
router.put("/:id", pageController.update);

router.delete("/:id", pageController.delete);

export default router;
