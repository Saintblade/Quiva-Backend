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
class CreatorController {
    // Check if user can become creator
    checkCreatorEligibility(req, res) {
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
                // Check if already a creator
                if (user.role === 'creator') {
                    res.status(400).json({
                        success: false,
                        message: 'You are already a creator',
                        isCreator: true
                    });
                    return;
                }
                // Check if profile is complete
                if (!user.onboardingCompleted) {
                    res.status(400).json({
                        success: false,
                        message: 'Please complete your profile first',
                        profileComplete: false
                    });
                    return;
                }
                res.json({
                    success: true,
                    message: 'Eligible to become creator',
                    eligible: true,
                    currentRole: user.role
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
    // Upgrade user to creator
    becomeCreator(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { penName, genres, experience, motivation } = req.body;
                // Validate required fields
                if (!penName || !genres || genres.length === 0) {
                    res.status(400).json({
                        success: false,
                        message: 'Pen name and at least one genre are required'
                    });
                    return;
                }
                const user = yield User_model_1.default.findById(req.userId);
                if (!user) {
                    res.status(404).json({
                        success: false,
                        message: 'User not found'
                    });
                    return;
                }
                // Check if already a creator
                if (user.role === 'creator') {
                    res.status(400).json({
                        success: false,
                        message: 'You are already a creator'
                    });
                    return;
                }
                // Upgrade to creator
                user.role = 'creator';
                user.creatorProfile = {
                    penName,
                    genres,
                    verified: false
                };
                yield user.save();
                res.json({
                    success: true,
                    message: 'Successfully upgraded to creator account',
                    user: {
                        id: user.id,
                        username: user.username,
                        role: user.role,
                        creatorProfile: user.creatorProfile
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
    // Get creator dashboard data (placeholder for now)
    getDashboard(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield User_model_1.default.findById(req.userId);
                if (!user || user.role !== 'creator') {
                    res.status(403).json({
                        success: false,
                        message: 'Creator access required'
                    });
                    return;
                }
                // For MVP, return mock data
                // In production, this would fetch actual comic stats
                const dashboardData = {
                    totalComics: 0,
                    totalViews: 0,
                    totalEarnings: 0,
                    followers: 0
                };
                res.json({
                    success: true,
                    dashboard: dashboardData,
                    creatorProfile: user.creatorProfile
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
    // Update creator profile
    updateCreatorProfile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { penName, genres } = req.body;
                const user = yield User_model_1.default.findById(req.userId);
                if (!user || user.role !== 'creator') {
                    res.status(403).json({
                        success: false,
                        message: 'Creator access required'
                    });
                    return;
                }
                if (!user.creatorProfile) {
                    res.status(400).json({
                        success: false,
                        message: 'Creator profile not found'
                    });
                    return;
                }
                // Update creator profile
                if (penName)
                    user.creatorProfile.penName = penName;
                if (genres && genres.length > 0)
                    user.creatorProfile.genres = genres;
                yield user.save();
                res.json({
                    success: true,
                    message: 'Creator profile updated',
                    creatorProfile: user.creatorProfile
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
exports.default = new CreatorController();
