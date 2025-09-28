import { Router } from "express";
import {
  getWalletMessage,
  verifyWalletSignature,
  createUser,
  getUser,
  getUsers,
  updateUser,
  deleteUser,
  becomeCreator,
  updateProfile,
  updateEmail,
  updateUsername,
  refreshToken,
} from "./user.controller";
import MulterService from "../../lib/multer";
import { auth } from "../../middleware/auth";

const router = Router();
router.get("/wallet/message", (req, res) => {
  res.send("user home");
});

router.post("/wallet/message", getWalletMessage);
router.post("/wallet/verify", verifyWalletSignature);

router.post("/", createUser);
router.get("/:id", auth, getUser);
router.get("/", getUsers);
router.put("/:id", auth, updateUser);
router.delete("/:id", auth, deleteUser);

router.put(
  "/:id/profile",
  auth,
  MulterService.uploadMultiple("files", 2) as any,
  updateProfile
);
router.put("/:id/email", auth, updateEmail);
router.put("/:id/username", auth, updateUsername);
router.put("/:id/become-creator", auth, becomeCreator);
router.post("/auth/refresh", refreshToken);

export default router;
