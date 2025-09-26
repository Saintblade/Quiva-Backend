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
exports.deleteUser = exports.updateUser = exports.getUsers = exports.getUser = exports.createUser = exports.verifyWalletSignature = exports.getWalletMessage = void 0;
const user_service_1 = require("./user.service");
const getWalletMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { walletAddress } = req.body;
        if (!walletAddress) {
            return res
                .status(400)
                .json({ success: false, message: "Wallet address is required" });
        }
        const { message, user } = yield user_service_1.userService.getWalletMessage(walletAddress);
        res.json({ success: true, message, userId: user._id });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.getWalletMessage = getWalletMessage;
const verifyWalletSignature = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { walletAddress, message, signature } = req.body;
        if (!walletAddress || !message || !signature) {
            return res.status(400).json({
                success: false,
                message: "Wallet address, message, and signature are required",
            });
        }
        const result = yield user_service_1.userService.verifyWalletSignature(walletAddress, message, signature);
        res.json(Object.assign({ success: true }, result));
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.verifyWalletSignature = verifyWalletSignature;
const createUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.createUser(req.body);
        res.status(201).json(user);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.createUser = createUser;
const getUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.getUserById(req.params.id);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        res.json(user);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.getUser = getUser;
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const limit = Number(req.query.limit) || 20;
        const skip = Number(req.query.skip) || 0;
        const users = yield user_service_1.userService.getUsers(limit, skip);
        res.json(users);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.getUsers = getUsers;
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.updateUser(req.params.id, req.body);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        res.json(user);
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.updateUser = updateUser;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.deleteUser(req.params.id);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        res.json({ message: "User deleted successfully" });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.deleteUser = deleteUser;
