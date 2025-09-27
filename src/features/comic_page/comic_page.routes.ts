import { Router } from "express";
import { pageController } from "./comic_page.controller";
import MulterService from "../../lib/multer";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";

const router = Router();

router.get("/", (req, res) => {
  res.send("comic page home");
});
router.post("/", pageController.create);

router.post(
  "/upload/:chapterId",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadMultiple("pages", 20),
  pageController.upload
);

router.get("/:id", pageController.getOne);

router.get("/chapter/:chapterId", pageController.getByChapter);
router.put("/:id", auth, verifyRole(Roles.CREATOR), pageController.update);

router.delete("/:id", auth, verifyRole(Roles.CREATOR), pageController.delete);

export default router;
