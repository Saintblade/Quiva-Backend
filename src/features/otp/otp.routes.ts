import { Router } from "express";
import { generateOTP, validateOTP } from "./otp.controller";

const router = Router();

router.post("/generate", generateOTP);
router.post("/verify", validateOTP);

export default router;
