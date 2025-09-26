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
exports.userService = void 0;
const ethers_1 = require("ethers");
const otp_service_1 = require("../otp/otp.service");
const user_repository_1 = __importDefault(require("./user.repository"));
const jwt_service_1 = __importDefault(require("../../services/auth/jwt.service"));
class UserService {
    createUser(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const usernameTaken = data.username
                ? yield user_repository_1.default.isUsernameTaken(data.username)
                : false;
            if (usernameTaken) {
                throw new Error("Username already taken");
            }
            return user_repository_1.default.create(data);
        });
    }
    getWalletMessage(walletAddress) {
        return __awaiter(this, void 0, void 0, function* () {
            const normalizedAddress = walletAddress.toLowerCase();
            const nonce = Math.floor(Math.random() * 1000000).toString();
            let user = yield user_repository_1.default.findByEntity({
                walletAddress: normalizedAddress,
            });
            if (!user) {
                user = yield user_repository_1.default.create({
                    walletAddress: normalizedAddress,
                    nonce,
                });
            }
            else {
                user.nonce = nonce;
                yield user.save();
            }
            const message = `Welcome to Quiva!\n\nSign this message to verify your wallet.\n\nWallet: ${normalizedAddress}\nNonce: ${nonce}`;
            return { message, user };
        });
    }
    verifyWalletSignature(walletAddress, message, signature) {
        return __awaiter(this, void 0, void 0, function* () {
            const normalizedAddress = walletAddress.toLowerCase();
            const user = yield user_repository_1.default.findByEntity({
                walletAddress: normalizedAddress,
            });
            if (!user)
                throw new Error("User not found. Request message first.");
            const recoveredAddress = ethers_1.ethers.verifyMessage(message, signature);
            if (recoveredAddress.toLowerCase() !== normalizedAddress) {
                throw new Error("Invalid signature");
            }
            user.nonce = undefined;
            user.lastLogin = new Date();
            yield user.save();
            const token = jwt_service_1.default.generateToken(user._id.toString());
            return {
                token,
                user: {
                    id: user._id.toString(),
                    walletAddress: user.walletAddress,
                    role: user.role,
                    username: user.username,
                    email: user.email,
                },
                isNewUser: !user.username,
            };
        });
    }
    getUserById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return user_repository_1.default.findById(id);
        });
    }
    getUsers() {
        return __awaiter(this, arguments, void 0, function* (limit = 20, skip = 0) {
            return user_repository_1.default.getAll(undefined, {}, undefined, limit, skip);
        });
    }
    updateUser(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            // Ensure email uniqueness if updating email
            if (data.email) {
                const existing = yield user_repository_1.default.findByEntity({ email: data.email });
                if (existing && existing._id.toString() !== id) {
                    throw new Error("Email already taken");
                }
            }
            return user_repository_1.default.updateById(id, data);
        });
    }
    deleteUser(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return user_repository_1.default.deleteById(id);
        });
    }
    requestOTPForUser(userId, email) {
        return __awaiter(this, void 0, void 0, function* () {
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            return (0, otp_service_1.createOTP)(userId, email || "", code);
        });
    }
    verifyUserOTP(userId, code) {
        return __awaiter(this, void 0, void 0, function* () {
            return (0, otp_service_1.verifyOTP)(userId, code);
        });
    }
}
exports.userService = new UserService();
