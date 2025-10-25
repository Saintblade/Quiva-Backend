"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.transactionService = void 0;
const transaction_repository_1 = require("./transaction.repository");
const transaction_type_1 = require("./transaction.type");
class TransactionService {
    getAllTransaction() {
        return __awaiter(this, arguments, void 0, function* (limit = 20, skip = 0) {
            return yield transaction_repository_1.transactionRepository.getAll(undefined, {}, undefined, limit, skip);
        });
    }
    createTransaction(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const payload = Object.assign(Object.assign({}, data), { status: transaction_type_1.ITransactionStatus.SUCCESS });
            return yield transaction_repository_1.transactionRepository.create(payload);
        });
    }
    hasPurchasedNft(comicId, buyerId) {
        return __awaiter(this, void 0, void 0, function* () {
            return transaction_repository_1.transactionRepository.exists({
                comicId,
                buyerId,
                status: transaction_type_1.ITransactionStatus.SUCCESS,
            });
        });
    }
    getUserLastPurchase(buyerId) {
        return __awaiter(this, void 0, void 0, function* () {
            return transaction_repository_1.transactionRepository.findByEntity({
                buyerId,
                status: transaction_type_1.ITransactionStatus.SUCCESS,
            }, undefined, {
                path: "comicId",
                select: "title coverImage publishType",
            });
        });
    }
    getAllUserPurchase(buyerId_1) {
        return __awaiter(this, arguments, void 0, function* (buyerId, status = transaction_type_1.ITransactionStatus.SUCCESS) {
            return transaction_repository_1.transactionRepository.getAll(undefined, {
                buyerId,
                status,
            });
        });
    }
    getBuyersByComic(comicId) {
        return __awaiter(this, void 0, void 0, function* () {
            return transaction_repository_1.transactionRepository.findByEntity({ comicId, status: transaction_type_1.ITransactionStatus.SUCCESS }, undefined, { path: "buyerId", select: "username avatar walletAddress" });
        });
    }
    updateStatus(txHash, newStatus) {
        return __awaiter(this, void 0, void 0, function* () {
            return transaction_repository_1.transactionRepository.updateOne({ txHash }, { status: newStatus, updatedAt: new Date() });
        });
    }
    getByTxHash(txHash) {
        return __awaiter(this, void 0, void 0, function* () {
            return transaction_repository_1.transactionRepository.findByEntity({ txHash });
        });
    }
    getComicSalesStats(comicId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield transaction_repository_1.transactionRepository.aggregate([
                { $match: { comicId, status: transaction_type_1.ITransactionStatus.SUCCESS } },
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
        });
    }
}
exports.transactionService = new TransactionService();
