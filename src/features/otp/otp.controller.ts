import { Request, Response } from "express";
import { createOTP, verifyOTP } from "./otp.service";

export const generateOTP = async (req: Request, res: Response) => {
  try {
    const { userId, email } = req.body;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const otp = await createOTP(userId, email, code);

    res.status(201).json({ message: "OTP generated", otp: otp.code });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const validateOTP = async (req: Request, res: Response) => {
  try {
    const { userId, code } = req.body;
    const result = await verifyOTP(userId, code);
    if (!result.valid) return res.status(400).json(result);

    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
