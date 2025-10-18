import { Response } from "express";
import { transactionService } from "./transaction.service";
import { ErrorHandler, ResponseHandler } from "../../error/ResponseHandler";
import { ITransactionStatus, TTransactionCreate } from "./transaction.type";
import { AuthRequest } from "../../middleware/auth";
import mongoose from "mongoose";

export const transactionController = {
  getAllTransaction: async (req: AuthRequest, res: Response) => {
    try {
      const limit = Number(req.query.limit) || 200;
      const skip = Number(req.query.skip) || 0;
      const result = await transactionService.getAllTransaction(limit, skip);
      return ResponseHandler(res, 200, "All transactions fetched", result);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  createTransaction: async (req: AuthRequest, res: Response) => {
    try {
      const body = req.body;
      console.log({ a: req._id });
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      console.log({ buyerId });
      const comicId = new mongoose.Types.ObjectId(body.comicId as string);
      const payload: TTransactionCreate = { ...body, buyerId, comicId };
      const result = await transactionService.createTransaction(payload);
      return ResponseHandler(
        res,
        201,
        "Transaction created successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  getUserLastPurchase: async (req: AuthRequest, res: Response) => {
    try {
      console.log({ a: req._id });
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      console.log({ buyerId });

      return ResponseHandler(res, 200, "User purchases fetched", "");
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  getAllUserPurchase: async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      const result = await transactionService.getAllUserPurchase(buyerId);
      return ResponseHandler(res, 200, "All user transactions fetched", result);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  hasPurchased: async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      const { comicId } = req.params;
      const result = await transactionService.hasPurchased(comicId, buyerId);
      return ResponseHandler(res, 200, "User purchase check fetched", result);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  getBuyersByComic: async (req: AuthRequest, res: Response) => {
    try {
      const { comicId } = req.params;
      const result = await transactionService.getBuyersByComic(comicId);
      return ResponseHandler(res, 200, "Buyers fetched successfully", result);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  getByTxHash: async (req: AuthRequest, res: Response) => {
    try {
      const { txHash } = req.params;
      const result = await transactionService.getByTxHash(txHash);
      return ResponseHandler(res, 200, "Transaction fetched", result);
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },

  updateStatus: async (req: AuthRequest, res: Response) => {
    try {
      const { txHash, newStatus } = req.body;

      const validStatuses = Object.values(ITransactionStatus).map((s) =>
        s.toLowerCase()
      );
      const isValidStatus = validStatuses.includes(newStatus.toLowerCase());

      if (!isValidStatus) {
        return ErrorHandler(res, "Invalid transaction status provided", 400);
      }

      const result = await transactionService.updateStatus(
        txHash,
        newStatus as ITransactionStatus
      );
      return ResponseHandler(
        res,
        200,
        "Transaction status updated successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(res, err.message, 400);
    }
  },
};
