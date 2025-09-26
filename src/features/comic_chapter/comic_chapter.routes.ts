import { Router } from "express";
import { chapterController } from "./comic_chapter.controller";

const router = Router();

router.post("/", chapterController.create);
router.get("/:id", chapterController.getOne);
router.get("/comic/:comicId", chapterController.getByComic);
router.put("/:id", chapterController.update);
router.delete("/:id", chapterController.delete);

export default router;
