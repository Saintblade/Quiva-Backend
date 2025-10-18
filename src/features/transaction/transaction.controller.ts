import { Request, Response } from "express";
import { transactionService } from "./transaction.service";

export const getAllTransaction = async (req: Request, res: Response) => {
  const result = await transactionService.getAllTransaction();
  res.status(200).json(result);
};
