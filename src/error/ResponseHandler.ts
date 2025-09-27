import { Response } from "express";

export function ResponseHandler(
  res: Response,
  status: number,
  message: string,
  data: any = null
) {
  res.status(status).json({
    success: status < 400,
    status,
    message,
    data,
  });
}

export function ErrorHandler(
  res: Response,
  message: string,
  statusCode: number = 500,
  data: any = null
) {
  console.error(`[${statusCode}] ${message}`);
  return ResponseHandler(res, statusCode, message, data);
}
