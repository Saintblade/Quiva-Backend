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
const crypto_1 = __importDefault(require("crypto"));
const waitlist_model_1 = __importDefault(require("../models/waitlist.model"));
const waitlistEmail_service_1 = __importDefault(require("../services/waitlist/waitlistEmail.service"));
class WaitlistController {
    // Submit email to waitlist
    joinWaitlist(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { email } = req.body;
                if (!email) {
                    res.status(400).json({
                        success: false,
                        message: 'Email is required'
                    });
                    return;
                }
                // Check if email is valid format
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    res.status(400).json({
                        success: false,
                        message: 'Please provide a valid email address'
                    });
                    return;
                }
                // Check if already on waitlist
                const existingEntry = yield waitlist_model_1.default.findOne({
                    email: email.toLowerCase()
                });
                if (existingEntry) {
                    if (existingEntry.verified) {
                        res.status(400).json({
                            success: false,
                            message: 'This email is already verified on the waitlist'
                        });
                        return;
                    }
                    // Resend verification email if not verified
                    const newToken = crypto_1.default.randomBytes(32).toString('hex');
                    existingEntry.verificationToken = newToken;
                    existingEntry.tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
                    yield existingEntry.save();
                    yield waitlistEmail_service_1.default.sendWaitlistVerification(email, newToken);
                    res.json({
                        success: true,
                        message: 'Verification email resent. Please check your inbox.'
                    });
                    return;
                }
                // Generate verification token
                const verificationToken = crypto_1.default.randomBytes(32).toString('hex');
                // Create waitlist entry
                const waitlistEntry = yield waitlist_model_1.default.create({
                    email: email.toLowerCase(),
                    verificationToken,
                    tokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
                    verified: false,
                    position: (yield waitlist_model_1.default.countDocuments()) + 1
                });
                // Send verification email
                yield waitlistEmail_service_1.default.sendWaitlistVerification(email, verificationToken);
                res.status(201).json({
                    success: true,
                    message: 'Successfully joined the waitlist! Please check your email to verify.',
                    data: {
                        email: waitlistEntry.email,
                        position: waitlistEntry.position
                    }
                });
            }
            catch (error) {
                console.error('Waitlist signup error:', error);
                res.status(500).json({
                    success: false,
                    message: 'Failed to join waitlist. Please try again.'
                });
            }
        });
    }
    // Verify email from link
    verifyEmail(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const { token } = req.params;
                if (!token) {
                    res.status(400).json({
                        success: false,
                        message: 'Verification token is required'
                    });
                    return;
                }
                // Find entry with this token
                const waitlistEntry = yield waitlist_model_1.default.findOne({
                    verificationToken: token,
                    tokenExpiry: { $gt: new Date() }
                });
                if (!waitlistEntry) {
                    res.status(400).json({
                        success: false,
                        message: 'Invalid or expired verification link'
                    });
                    return;
                }
                // Mark as verified
                waitlistEntry.verified = true;
                waitlistEntry.verifiedAt = new Date();
                waitlistEntry.verificationToken = undefined;
                waitlistEntry.tokenExpiry = undefined;
                yield waitlistEntry.save();
                // Send welcome email
                yield waitlistEmail_service_1.default.sendWaitlistWelcome(waitlistEntry.email, waitlistEntry.position);
                // Redirect to success page or return success response
                if ((_a = req.headers.accept) === null || _a === void 0 ? void 0 : _a.includes('text/html')) {
                    // If request is from browser, redirect to success page
                    res.redirect(`${process.env.FRONTEND_URL}/waitlist/success?email=${waitlistEntry.email}&position=${waitlistEntry.position}`);
                }
                else {
                    // API response
                    res.json({
                        success: true,
                        message: 'Email verified successfully!',
                        data: {
                            email: waitlistEntry.email,
                            position: waitlistEntry.position,
                            verified: true
                        }
                    });
                }
            }
            catch (error) {
                console.error('Email verification error:', error);
                res.status(500).json({
                    success: false,
                    message: 'Verification failed. Please try again.'
                });
            }
        });
    }
    // Check waitlist status
    checkStatus(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { email } = req.query;
                if (!email) {
                    res.status(400).json({
                        success: false,
                        message: 'Email is required'
                    });
                    return;
                }
                const waitlistEntry = yield waitlist_model_1.default.findOne({
                    email: email.toLowerCase()
                });
                if (!waitlistEntry) {
                    res.status(404).json({
                        success: false,
                        message: 'Email not found on waitlist'
                    });
                    return;
                }
                res.json({
                    success: true,
                    data: {
                        email: waitlistEntry.email,
                        position: waitlistEntry.position,
                        verified: waitlistEntry.verified,
                        joinedAt: waitlistEntry.createdAt
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: 'Failed to check status'
                });
            }
        });
    }
    // Get waitlist stats (admin only)
    getWaitlistStats(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const [total, verified, unverified] = yield Promise.all([
                    waitlist_model_1.default.countDocuments(),
                    waitlist_model_1.default.countDocuments({ verified: true }),
                    waitlist_model_1.default.countDocuments({ verified: false })
                ]);
                const recentSignups = yield waitlist_model_1.default.find()
                    .sort({ createdAt: -1 })
                    .limit(10)
                    .select('email verified createdAt position');
                res.json({
                    success: true,
                    data: {
                        stats: {
                            total,
                            verified,
                            unverified,
                            verificationRate: total > 0 ? ((verified / total) * 100).toFixed(2) : '0'
                        },
                        recentSignups
                    }
                });
            }
            catch (error) {
                res.status(500).json({
                    success: false,
                    message: 'Failed to get waitlist stats'
                });
            }
        });
    }
}
exports.default = new WaitlistController();
