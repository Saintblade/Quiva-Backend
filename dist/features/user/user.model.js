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
exports.UserModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const user_type_1 = require("./user.type");
const CreatorProfileSchema = new mongoose_1.Schema({
    penName: { type: String },
    genres: { type: [String], default: [] },
    verified: { type: Boolean, default: false },
}, { _id: false });
const UserSchema = new mongoose_1.Schema({
    walletAddress: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
    },
    email: { type: String, unique: true, sparse: true },
    emailVerified: { type: Boolean, default: false },
    username: { type: String, unique: true, sparse: true },
    displayName: { type: String },
    bio: { type: String },
    avatar: { type: String },
    banner: {
        type: String,
        default: "https://avatar.iran.liara.run/username?username=Default+User",
    },
    role: {
        type: [String],
        enum: Object.values(user_type_1.Roles),
        default: [user_type_1.Roles.READER],
    },
    creatorProfile: {
        type: CreatorProfileSchema,
        default: { verified: false },
    },
    onboardingCompleted: { type: Boolean, default: false },
    nonce: { type: String },
}, { timestamps: { createdAt: true, updatedAt: "lastLogin" } });
UserSchema.statics.isUsernameTaken = function (username, excludeUserId) {
    return __awaiter(this, void 0, void 0, function* () {
        const query = { username };
        if (excludeUserId)
            query._id = { $ne: excludeUserId };
        const user = yield this.findOne(query).lean();
        return !!user;
    });
};
UserSchema.pre("save", function (next) {
    if (!this.banner && this.username) {
        this.banner = `https://avatar.iran.liara.run/username?username=${encodeURIComponent(this.username)}`;
    }
    next();
});
exports.UserModel = mongoose_1.default.model("User", UserSchema);
