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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.transactionController = void 0;
const transaction_service_1 = require("./transaction.service");
const ResponseHandler_1 = require("../../error/ResponseHandler");
const transaction_type_1 = require("./transaction.type");
const mongoose_1 = __importDefault(require("mongoose"));
exports.transactionController = {
    getAllTransaction: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const limit = Number(req.query.limit) || 200;
            const skip = Number(req.query.skip) || 0;
            const result = yield transaction_service_1.transactionService.getAllTransaction(limit, skip);
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "All transactions retrieved successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to fetch transactions: " + err.message, 400);
        }
    }),
    createTransaction: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const body = req.body;
            const buyerId = new mongoose_1.default.Types.ObjectId(req._id).toString();
            const comicId = new mongoose_1.default.Types.ObjectId(body.comicId);
            const payload = Object.assign(Object.assign({}, body), { buyerId, comicId });
            const result = yield transaction_service_1.transactionService.createTransaction(payload);
            return (0, ResponseHandler_1.ResponseHandler)(res, 201, "Transaction created successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to create transaction: " + err.message, 400);
        }
    }),
    getUserLastPurchase: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const buyerId = new mongoose_1.default.Types.ObjectId(req._id).toString();
            const result = yield transaction_service_1.transactionService.getUserLastPurchase(buyerId);
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Last purchase retrieved successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to fetch last purchase: " + err.message, 400);
        }
    }),
    getAllUserPurchase: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const buyerId = new mongoose_1.default.Types.ObjectId(req._id).toString();
            const result = yield transaction_service_1.transactionService.getAllUserPurchase(buyerId);
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "All user transactions retrieved successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to fetch user transactions: " + err.message, 400);
        }
    }),
    hasPurchasedNft: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const buyerId = new mongoose_1.default.Types.ObjectId(req._id).toString();
            const { comicId } = req.params;
            const result = yield transaction_service_1.transactionService.hasPurchasedNft(comicId, buyerId);
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User purchase status retrieved successfully", { purchased: result });
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to check user purchase: " + err.message, 400);
        }
    }),
    getBuyersByComic: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { comicId } = req.params;
            const result = yield transaction_service_1.transactionService.getBuyersByComic(comicId);
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Buyers of the comic retrieved successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to fetch buyers: " + err.message, 400);
        }
    }),
    getByTxHash: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { txHash } = req.params;
            const result = yield transaction_service_1.transactionService.getByTxHash(txHash);
            if (!result) {
                return (0, ResponseHandler_1.ErrorHandler)(res, "Transaction not found", 404);
            }
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Transaction retrieved successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to fetch transaction: " + err.message, 400);
        }
    }),
    updateStatus: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { txHash, newStatus } = req.body;
            const validStatuses = Object.values(transaction_type_1.ITransactionStatus).map((s) => s.toLowerCase());
            if (!validStatuses.includes(newStatus.toLowerCase())) {
                return (0, ResponseHandler_1.ErrorHandler)(res, "Invalid transaction status provided", 400);
            }
            const result = yield transaction_service_1.transactionService.updateStatus(txHash, newStatus);
            return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Transaction status updated successfully", result);
        }
        catch (err) {
            (0, ResponseHandler_1.ErrorHandler)(res, "Failed to update transaction status: " + err.message, 400);
        }
    }),
};
