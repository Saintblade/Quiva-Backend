"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const transaction_type_1 = require("./transaction.type");
const transactionSchema = new mongoose_1.default.Schema({
    buyerId: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    comicId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Comic", required: true },
    walletAddress: { type: String, required: true, lowercase: true },
    nftId: { type: mongoose_1.Schema.Types.ObjectId, ref: "NFT" },
    txHash: { type: String },
    price: { type: Number, required: true },
    currency: { type: String, default: "HBAR" },
    status: {
        type: String,
        enum: Object.values(transaction_type_1.ITransactionStatus),
        default: transaction_type_1.ITransactionStatus.PENDING,
    },
    purchasedAt: { type: Date, default: Date.now },
}, { timestamps: true });
transactionSchema.index({ walletAddress: 1, comicId: 1 }, { unique: true });
transactionSchema.index({ buyerId: 1, status: 1, purchasedAt: -1 });
transactionSchema.index({ comicId: 1, status: 1, purchasedAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ purchasedAt: -1 });
transactionSchema.index({ comicId: 1, buyerId: 1, status: 1 }, { unique: true });
exports.TransactionModel = mongoose_1.default.model("Transaction", transactionSchema);
