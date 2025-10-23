"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.transactionRepository = void 0;
const repository_1 = __importDefault(require("../../contract/repository"));
const transaction_model_1 = require("./transaction.model");
class TransactionRepository extends repository_1.default {
    constructor() {
        super(transaction_model_1.TransactionModel);
    }
}
exports.transactionRepository = new TransactionRepository();
