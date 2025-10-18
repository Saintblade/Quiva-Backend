import Repository from "../../contract/repository";
import { TransactionModel } from "./transaction.model";
import { ITransactionDocument } from "./transaction.type";

class TransactionRepository extends Repository<ITransactionDocument> {
  constructor() {
    super(TransactionModel);
  }
}

export const transactionRepository = new TransactionRepository();
