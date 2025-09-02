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
const User_model_1 = __importDefault(require("../models/User.model"));
class UserController {
    // Complete onboarding
    completeOnboarding(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.userId;
                const { username, displayName, bio, role, penName, genres } = req.body;
                // Validate required fields
                if (!username || !role) {
                    res.status(400).json({
                        success: false,
                        message: 'Username and role are required'
                    });
                    return;
                }
                // Validate role
                if (!['reader', 'creator'].includes(role)) {
                    res.status(400).json({
                        success: false,
                        message: 'Invalid role. Must be reader or creator'
                    });
                    return;
                }
                // Check username availability
                const usernameTaken = yield User_model_1.default.isUsernameTaken(username, userId);
                if (usernameTaken) {
                    res.status(400).json({
                        success: false,
                        message: 'Username is already taken'
                    });
                    return;
                }
                // Find user
                const user = yield User_model_1.default.findById(userId);
                if (!user) {
                    res.status(404).json({
                        success: false,
                        message: 'User not found'
                    });
                    return;
                }
                // Update user profile
                user.username = username.toLowerCase();
                user.displayName = displayName || username;
                user.bio = bio || '';
                user.role = role;
                user.onboardingCompleted = true;
                // If creator, add creator-specific fields
                if (role === 'creator') {
                    user.creatorProfile = {
                        penName: penName || displayName || username,
                        genres: genres || [],
                        verified: false
                    };
                }
                yield user.save();
                res.json({
                    success: true,
                    message: 'Onboarding completed successfully',
                    user: {
                        id: user.id,
                        email: user.email,
                        walletAddress: user.walletAddress,
                        username: user.username,
                        displayName: user.displayName,
                        bio: user.bio,
                        avatar: user.avatar,
                        role: user.role,
                        creatorProfile: user.creatorProfile,
                        onboardingCompleted: user.onboardingCompleted
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Check username availability
    checkUsername(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { username } = req.body;
                if (!username) {
                    res.status(400).json({
                        success: false,
                        message: 'Username is required'
                    });
                    return;
                }
                // Check minimum length
                if (username.length < 3) {
                    res.status(400).json({
                        success: false,
                        message: 'Username must be at least 3 characters',
                        available: false
                    });
                    return;
                }
                // Check if username is taken
                const taken = yield User_model_1.default.isUsernameTaken(username);
                res.json({
                    success: true,
                    available: !taken,
                    message: taken ? 'Username is taken' : 'Username is available'
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Get user profile
    getProfile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield User_model_1.default.findById(req.userId);
                if (!user) {
                    res.status(404).json({
                        success: false,
                        message: 'User not found'
                    });
                    return;
                }
                res.json({
                    success: true,
                    user: {
                        id: user.id,
                        email: user.email,
                        walletAddress: user.walletAddress,
                        username: user.username,
                        displayName: user.displayName,
                        bio: user.bio,
                        avatar: user.avatar,
                        role: user.role,
                        creatorProfile: user.creatorProfile,
                        onboardingCompleted: user.onboardingCompleted
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Update profile
    updateProfile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.userId;
                const { displayName, bio, penName, genres } = req.body;
                const user = yield User_model_1.default.findById(userId);
                if (!user) {
                    res.status(404).json({
                        success: false,
                        message: 'User not found'
                    });
                    return;
                }
                // Update fields if provided
                if (displayName !== undefined)
                    user.displayName = displayName;
                if (bio !== undefined)
                    user.bio = bio;
                // Update creator fields if user is a creator
                if (user.role === 'creator' && user.creatorProfile) {
                    if (penName !== undefined)
                        user.creatorProfile.penName = penName;
                    if (genres !== undefined)
                        user.creatorProfile.genres = genres;
                }
                yield user.save();
                res.json({
                    success: true,
                    message: 'Profile updated successfully',
                    user: {
                        id: user.id,
                        email: user.email,
                        walletAddress: user.walletAddress,
                        username: user.username,
                        displayName: user.displayName,
                        bio: user.bio,
                        avatar: user.avatar,
                        role: user.role,
                        creatorProfile: user.creatorProfile,
                        onboardingCompleted: user.onboardingCompleted
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
    // Upload avatar (simplified for MVP)
    uploadAvatar(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // For MVP, we'll just store a URL or base64 string
                // In production, you'd upload to Cloudinary/S3
                const { avatar } = req.body;
                const user = yield User_model_1.default.findById(req.userId);
                if (!user) {
                    res.status(404).json({
                        success: false,
                        message: 'User not found'
                    });
                    return;
                }
                user.avatar = avatar;
                yield user.save();
                res.json({
                    success: true,
                    message: 'Avatar updated successfully',
                    avatar: user.avatar
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: error.message
                });
            }
        });
    }
}
exports.default = new UserController();
