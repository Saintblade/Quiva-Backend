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
      return ResponseHandler(
        res,
        200,
        "All transactions retrieved successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(res, "Failed to fetch transactions: " + err.message, 400);
    }
  },

  createTransaction: async (req: AuthRequest, res: Response) => {
    try {
      const body = req.body;
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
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
      ErrorHandler(res, "Failed to create transaction: " + err.message, 400);
    }
  },

  getUserLastPurchase: async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      const result = await transactionService.getUserLastPurchase(buyerId);
      return ResponseHandler(
        res,
        200,
        "Last purchase retrieved successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(res, "Failed to fetch last purchase: " + err.message, 400);
    }
  },

  getAllUserPurchase: async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      const result = await transactionService.getAllUserPurchase(buyerId);
      return ResponseHandler(
        res,
        200,
        "All user transactions retrieved successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(
        res,
        "Failed to fetch user transactions: " + err.message,
        400
      );
    }
  },

  hasPurchasedNft: async (req: AuthRequest, res: Response) => {
    try {
      const buyerId = new mongoose.Types.ObjectId(req._id).toString();
      const { comicId } = req.params;
      const result = await transactionService.hasPurchasedNft(comicId, buyerId);
      return ResponseHandler(
        res,
        200,
        "User purchase status retrieved successfully",
        { purchased: result }
      );
    } catch (err: any) {
      ErrorHandler(res, "Failed to check user purchase: " + err.message, 400);
    }
  },

  getBuyersByComic: async (req: AuthRequest, res: Response) => {
    try {
      const { comicId } = req.params;
      const result = await transactionService.getBuyersByComic(comicId);
      return ResponseHandler(
        res,
        200,
        "Buyers of the comic retrieved successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(res, "Failed to fetch buyers: " + err.message, 400);
    }
  },

  getByTxHash: async (req: AuthRequest, res: Response) => {
    try {
      const { txHash } = req.params;
      const result = await transactionService.getByTxHash(txHash);
      if (!result) {
        return ErrorHandler(res, "Transaction not found", 404);
      }
      return ResponseHandler(
        res,
        200,
        "Transaction retrieved successfully",
        result
      );
    } catch (err: any) {
      ErrorHandler(res, "Failed to fetch transaction: " + err.message, 400);
    }
  },

  updateStatus: async (req: AuthRequest, res: Response) => {
    try {
      const { txHash, newStatus } = req.body;
      const validStatuses = Object.values(ITransactionStatus).map((s) =>
        s.toLowerCase()
      );
      if (!validStatuses.includes(newStatus.toLowerCase())) {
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
      ErrorHandler(
        res,
        "Failed to update transaction status: " + err.message,
        400
      );
    }
  },
};
