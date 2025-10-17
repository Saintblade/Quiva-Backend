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
exports.refreshToken = exports.updateUsername = exports.updateEmail = exports.updateProfile = exports.becomeCreator = exports.deleteUser = exports.updateUser = exports.getUsers = exports.getUser = exports.createUser = exports.verifyWalletSignature = exports.getWalletMessage = void 0;
const user_service_1 = require("./user.service");
const ResponseHandler_1 = require("../../error/ResponseHandler");
const jwt_1 = __importDefault(require("../../lib/jwt"));
const claudinary_1 = __importDefault(require("../../lib/claudinary"));
const getWalletMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { walletAddress } = req.body;
        if (!walletAddress) {
            return (0, ResponseHandler_1.ErrorHandler)(res, "Wallet address is required", 400);
        }
        const user = yield user_service_1.userService.getOrCreateUserByWallet(walletAddress);
        const accessToken = jwt_1.default.generateAccessToken({
            id: user.id,
            roles: user.role,
        });
        const refreshToken = jwt_1.default.generateRefreshToken({
            id: user.id,
            roles: user.role,
        });
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Wallet verified successfully", {
            accessToken,
            refreshToken,
            user,
        });
    }
    catch (error) {
        return (0, ResponseHandler_1.ErrorHandler)(res, error.message, 500);
    }
});
exports.getWalletMessage = getWalletMessage;
const verifyWalletSignature = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { walletAddress } = req.body;
        if (!walletAddress) {
            return (0, ResponseHandler_1.ErrorHandler)(res, "walletAddress, message, and signature are required", 400);
        }
        const user = yield user_service_1.userService.getOrCreateUserByWallet(walletAddress);
        const accessToken = jwt_1.default.generateAccessToken({
            id: user.id,
            roles: user.role,
        });
        const refreshToken = jwt_1.default.generateRefreshToken({
            id: user.id,
            roles: user.role,
        });
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Wallet verified successfully", {
            accessToken,
            refreshToken,
            user,
        });
    }
    catch (error) {
        return (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.verifyWalletSignature = verifyWalletSignature;
const createUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.createUser(req.body);
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User Created Succes", {
            user,
        });
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.createUser = createUser;
const getUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.getUserById(req.params.id);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User Details", {
            user,
        });
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.getUser = getUser;
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const limit = Number(req.query.limit) || 20;
        const skip = Number(req.query.skip) || 0;
        const users = yield user_service_1.userService.getUsers(limit, skip);
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User Details", {
            users,
        });
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.getUsers = getUsers;
const updateUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.updateUser(req.params.id, req.body);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User Update successfull", {
            user,
        });
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.updateUser = updateUser;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.deleteUser(req.params.id);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return (0, ResponseHandler_1.ResponseHandler)(res, 204, "User deleted successfully");
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.deleteUser = deleteUser;
const becomeCreator = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.becomeCreator(Object.assign({ userId: req.params.id }, req.body));
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "Creator role successfully assigned", user);
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.becomeCreator = becomeCreator;
const updateProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const userId = req.params.id;
        const { displayName, bio } = req.body;
        let avatarUrl, bannerUrl;
        if (req.files) {
            const files = req.files;
            if ((_a = files.avatar) === null || _a === void 0 ? void 0 : _a[0]) {
                avatarUrl = (yield claudinary_1.default.uploadSingleImage(files.avatar[0].path)).secure_url;
            }
            if ((_b = files.banner) === null || _b === void 0 ? void 0 : _b[0]) {
                bannerUrl = (yield claudinary_1.default.uploadSingleImage(files.banner[0].path)).secure_url;
            }
        }
        const updatedUser = yield user_service_1.userService.updateProfile(userId, {
            displayName,
            bio,
            avatar: avatarUrl,
            banner: bannerUrl,
        });
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User profile updated successfully", updatedUser);
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.updateProfile = updateProfile;
const updateEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.updateEmail(req.params.id, req.body.email);
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "User Email Udate Successfull", user);
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.updateEmail = updateEmail;
const updateUsername = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_service_1.userService.updateUsername(req.params.id, req.body.username);
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "UserName Udate Successfull", user);
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.updateUsername = updateUsername;
const refreshToken = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token } = req.body;
        if (!token) {
            return (0, ResponseHandler_1.ErrorHandler)(res, "REFRESH_TOKEN_REQUIRED", 400);
        }
        console.log({ token });
        const decoded = jwt_1.default.verifyToken(token);
        const user = yield user_service_1.userService.getUserById(decoded.id);
        if (!user) {
            return (0, ResponseHandler_1.ErrorHandler)(res, "INVALID_USER", 401);
        }
        const accessToken = jwt_1.default.generateAccessToken({
            id: user.id,
            roles: user.role,
        });
        const refreshToken = jwt_1.default.generateRefreshToken({
            id: user.id,
            roles: user.role,
        });
        return (0, ResponseHandler_1.ResponseHandler)(res, 200, "New Refresh token sent", {
            accessToken,
            refreshToken,
            user,
        });
    }
    catch (error) {
        (0, ResponseHandler_1.ErrorHandler)(res, error.message, 400);
    }
});
exports.refreshToken = refreshToken;
