import Repository from "../../contract/repository";
import { IOTPDocument } from "./otp.type";
import { OTPModel } from "./otp.model";

class OTPRepository extends Repository<IOTPDocument> {
  constructor() {
    super(OTPModel);
  }
}

export default new OTPRepository();
