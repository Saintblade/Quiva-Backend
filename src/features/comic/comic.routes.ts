import { Router } from "express";
import { comicController } from "./comic.controller";
import MulterService from "../../lib/multer";
import { auth } from "../../middleware/auth";
import { verifyRole } from "../../middleware/verifyRole";
import { Roles } from "../user/user.type";

const router = Router();

router.get("/home", (req, res) => res.send("Comic Home"));

router.post(
  "/",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadSingle("coverImage"),
  comicController.create
);

router.get("/all", comicController.getAll);

router.get("/:id", comicController.getOne);

router.put("/:id", auth, verifyRole(Roles.CREATOR), comicController.update);

router.put(
  "/:id/cover",
  auth,
  verifyRole(Roles.CREATOR),
  MulterService.uploadSingle("coverImage"),
  comicController.updateCover
);

router.delete("/:id", auth, verifyRole(Roles.CREATOR), comicController.delete);

export default router;
