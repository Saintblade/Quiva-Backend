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
const nodemailer_1 = __importDefault(require("nodemailer"));
const OTP_model_1 = __importDefault(require("../../models/OTP.model"));
class EmailService {
    constructor() {
        this.websiteURL = process.env.WEBSITE_URL || 'http://localhost:3000';
        this.transporter = nodemailer_1.default.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    // Generate 6-digit OTP
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    // Send OTP email
    sendOTP(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Delete any existing OTP for this email
                yield OTP_model_1.default.deleteMany({ email: email.toLowerCase() });
                // Generate new OTP
                const code = this.generateOTP();
                // Save OTP to database
                yield OTP_model_1.default.create({
                    email: email.toLowerCase(),
                    code
                });
                // Email HTML template
                const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(to right, #667eea, #764ba2); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">Quiva</h1>
          </div>
          <div style="padding: 30px; background: #f7f7f7;">
            <h2 style="color: #333;">Your Verification Code</h2>
            <p style="color: #666; font-size: 16px;">Use this code to complete your sign-in:</p>
            <div style="background: white; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
              <h1 style="color: #667eea; letter-spacing: 5px; margin: 0;">${code}</h1>
            </div>
            <p style="color: #666; font-size: 16px;">Or click the button below to sign in:</p>
            <a href="${this.websiteURL}/auth/verify-email?email=${encodeURIComponent(email)}&code=${code}" style="display: inline-block; padding: 10px 20px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">Verify Email</a>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 14px;">This code will expire in 10 minutes.</p>
            <p style="color: #999; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
          </div>
        </div>
      `;
                // Send email
                yield this.transporter.sendMail({
                    from: `"Quiva" <${process.env.EMAIL_MAIN_USER}>`,
                    to: email,
                    subject: `${code} is your Quiva verification code`,
                    html
                });
                return { success: true, message: 'OTP sent successfully' };
            }
            catch (error) {
                console.error('Email error:', error);
                throw new Error('Failed to send OTP');
            }
        });
    }
    // Verify OTP
    verifyOTP(email, code) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const otp = yield OTP_model_1.default.findOne({
                    email: email.toLowerCase(),
                    code
                });
                if (!otp) {
                    return { success: false, message: 'Invalid or expired code' };
                }
                // Delete OTP after successful verification
                yield OTP_model_1.default.deleteOne({ _id: otp._id });
                return { success: true };
            }
            catch (error) {
                throw new Error('OTP verification failed');
            }
        });
    }
}
exports.default = new EmailService();
