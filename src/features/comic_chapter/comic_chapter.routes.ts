import { Router } from "express";
import { chapterController } from "./comic_chapter.controller";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";

const router = Router();

router.get("/", (req, res) => {
  res.send("comic chapter home");
});
router.post("/", auth, verifyRole(Roles.CREATOR), chapterController.create);
router.get("/:id", chapterController.getOne);
router.get("/comic/:comicId", chapterController.getByComic);
router.put("/:id", auth, verifyRole(Roles.CREATOR), chapterController.update);
router.delete(
  "/:id",
  auth,
  verifyRole(Roles.CREATOR),
  chapterController.delete
);

export default router;
