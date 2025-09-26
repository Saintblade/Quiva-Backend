import { Router } from "express";
import { comicController } from "./comic.controller";
import MulterService from "../../lib/multer";

const router = Router();
router.post(
  "/",
  MulterService.uploadSingle("coverImage"),
  comicController.create
);
router.get("/", comicController.getAll);
router.get("/:id", comicController.getOne);
router.put("/:id", comicController.update);
router.put(
  "/:id/cover",
  MulterService.uploadSingle("coverImage"),
  comicController.updateCover
);
router.delete("/:id", comicController.delete);

export default router;
