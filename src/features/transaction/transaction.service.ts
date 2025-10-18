import { transactionRepository } from "./transaction.repository";
import { ITransactionStatus, TTransactionCreate } from "./transaction.type";

class TransactionService {
  async getAllTransaction(limit = 20, skip = 0) {
    return await transactionRepository.getAll(
      undefined,
      {},
      undefined,
      limit,
      skip
    );
  }
  async createTransaction(data: TTransactionCreate) {
    const payload = {
      ...data,
      status: ITransactionStatus.SUCCESS,
    };
    return await transactionRepository.create(payload);
  }

  async hasPurchasedNft(comicId: string, buyerId: string) {
    return transactionRepository.exists({
      comicId,
      buyerId,
      status: ITransactionStatus.SUCCESS,
    });
  }

  async getUserLastPurchase(buyerId: string) {
    return transactionRepository.findByEntity(
      {
        buyerId,
        status: ITransactionStatus.SUCCESS,
      },
      undefined,
      {
        path: "comicId",
        select: "title coverImage publishType",
      }
    );
  }

  async getAllUserPurchase(
    buyerId: string,
    status: ITransactionStatus = ITransactionStatus.SUCCESS
  ) {
    return transactionRepository.getAll(undefined, {
      buyerId,
      status,
    });
  }

  async getBuyersByComic(comicId: string) {
    return transactionRepository.findByEntity(
      { comicId, status: ITransactionStatus.SUCCESS },
      undefined,
      { path: "buyerId", select: "username avatar walletAddress" }
    );
  }
  async updateStatus(txHash: string, newStatus: ITransactionStatus) {
    return transactionRepository.updateOne(
      { txHash },
      { status: newStatus, updatedAt: new Date() }
    );
  }

  async getByTxHash(txHash: string) {
    return transactionRepository.findByEntity({ txHash });
  }

  async getComicSalesStats(comicId: string) {
    const result = await transactionRepository.aggregate([
      { $match: { comicId, status: ITransactionStatus.SUCCESS } },
      {
        $group: {
          _id: "$comicId",
          totalSales: { $sum: "$price" },
          totalBuyers: { $addToSet: "$buyerId" },
          count: { $sum: 1 },
        },
      },
    ]);
    return result[0] || { totalSales: 0, count: 0, totalBuyers: [] };
  }
}

export const transactionService = new TransactionService();
