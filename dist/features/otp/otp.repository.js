"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const repository_1 = __importDefault(require("../../contract/repository"));
const otp_model_1 = require("./otp.model");
class OTPRepository extends repository_1.default {
    constructor() {
        super(otp_model_1.OTPModel);
    }
}
exports.default = new OTPRepository();
