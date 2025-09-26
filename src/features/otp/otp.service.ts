import otpRepository from "./otp.repository";
import { IOTP } from "./otp.type";
import { Types } from "mongoose";

export const createOTP = async (
  userId: string,
  email: string,
  code: string,
  ttlMinutes = 5
) => {
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  const otp: Partial<IOTP> = {
    userId: new Types.ObjectId(userId),
    email,
    code,
    expiresAt,
  };

  return otpRepository.create(otp);
};

export const verifyOTP = async (userId: string, code: string) => {
  const otp = await otpRepository.findByEntity({
    userId: new Types.ObjectId(userId),
    code,
  });

  if (!otp) return { valid: false, message: "Invalid or expired OTP" };

  if (otp.expiresAt < new Date()) {
    await otpRepository.deleteById(otp._id.toString());
    return { valid: false, message: "OTP expired" };
  }
  await otpRepository.deleteById(otp._id.toString());
  return { valid: true, message: "OTP verified" };
};
