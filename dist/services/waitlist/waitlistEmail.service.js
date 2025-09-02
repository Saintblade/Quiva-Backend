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
class WaitlistEmailService {
    constructor() {
        this.transporter = nodemailer_1.default.createTransport({
            host: process.env.EMAIL_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.EMAIL_PORT || '587'),
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    // Send verification email for waitlist
    sendWaitlistVerification(email, token) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const verificationUrl = `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/waitlist/verify/${token}`;
                const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            
            body {
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0;
              padding: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              min-height: 100vh;
            }
            
            .container {
              max-width: 600px;
              margin: 40px auto;
              background: #ffffff;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            }
            
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 40px 30px;
              text-align: center;
            }
            
            .logo {
              color: white;
              font-size: 36px;
              font-weight: 700;
              margin: 0;
              letter-spacing: -1px;
            }
            
            .content {
              padding: 40px 30px;
              background: #ffffff;
            }
            
            .emoji {
              font-size: 48px;
              text-align: center;
              margin-bottom: 20px;
            }
            
            h1 {
              color: #1a1a1a;
              font-size: 28px;
              font-weight: 700;
              margin: 0 0 20px 0;
              text-align: center;
              line-height: 1.3;
            }
            
            .message {
              color: #4a5568;
              font-size: 16px;
              line-height: 1.6;
              margin-bottom: 30px;
              text-align: center;
            }
            
            .highlight {
              color: #667eea;
              font-weight: 600;
            }
            
            .verify-button {
              display: inline-block;
              width: 100%;
              max-width: 300px;
              margin: 30px auto;
              padding: 16px 32px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              text-decoration: none;
              border-radius: 50px;
              font-weight: 600;
              font-size: 16px;
              text-align: center;
              box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
              transition: all 0.3s ease;
            }
            
            .verify-button:hover {
              transform: translateY(-2px);
              box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
            }
            
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            
            .footer {
              background: #f7f7f9;
              padding: 30px;
              text-align: center;
              border-top: 1px solid #e2e8f0;
            }
            
            .footer-text {
              color: #718096;
              font-size: 14px;
              line-height: 1.5;
              margin: 0;
            }
            
            .link-text {
              color: #a0aec0;
              font-size: 12px;
              margin-top: 20px;
              word-break: break-all;
            }
            
            .divider {
              width: 60px;
              height: 4px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              margin: 20px auto;
              border-radius: 2px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 class="logo">QUIVA</h1>
            </div>
            
            <div class="content">
              <div class="emoji">🎉</div>
              <h1>Welcome to the Quiva Creator Waitlist!</h1>
              
              <div class="divider"></div>
              
              <p class="message">
                Every great manga, comic, and meme starts with a <span class="highlight">bold creator</span> and you're now part of the first wave.
              </p>
              
              <p class="message">
                To secure your spot, please verify your email.
              </p>
              
              <div class="button-container">
                <a href="${verificationUrl}" class="verify-button">
                  ✅ Verify My Email
                </a>
              </div>
              
              <p class="link-text">
                Or copy and paste this link into your browser:<br>
                ${verificationUrl}
              </p>
            </div>
            
            <div class="footer">
              <p class="footer-text">
                This link will expire in 24 hours.<br>
                If you didn't sign up for Quiva, you can safely ignore this email.
              </p>
              <p class="footer-text" style="margin-top: 20px;">
                © 2025 Quiva. Empowering creators worldwide.
              </p>
            </div>
          </div>
        </body>
        </html>
      `;
                const plainText = `
🎉 Welcome to the Quiva Creator Waitlist!

Every great manga, comic, and meme starts with a bold creator and you're now part of the first wave.

To secure your spot, please verify your email by clicking the link below:

${verificationUrl}

This link will expire in 24 hours.

If you didn't sign up for Quiva, you can safely ignore this email.

© 2025 Quiva. Empowering creators worldwide.
      `;
                yield this.transporter.sendMail({
                    from: `"Quiva" <${process.env.EMAIL_MAIN_USER || 'noreply@quiva.io'}>`,
                    to: email,
                    subject: '🎨 Verify Your Spot on the Quiva Creator Waitlist',
                    text: plainText,
                    html
                });
                console.log(`Verification email sent to ${email}`);
            }
            catch (error) {
                console.error('Email sending error:', error);
                throw new Error('Failed to send verification email');
            }
        });
    }
    // Send welcome email after verification
    sendWaitlistWelcome(email, position) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            
            body {
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0;
              padding: 0;
              background: #f5f7fa;
            }
            
            .container {
              max-width: 600px;
              margin: 40px auto;
              background: #ffffff;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            }
            
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 40px 30px;
              text-align: center;
            }
            
            .success-icon {
              width: 80px;
              height: 80px;
              background: white;
              border-radius: 50%;
              margin: 0 auto 20px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 40px;
            }
            
            .logo {
              color: white;
              font-size: 36px;
              font-weight: 700;
              margin: 0;
            }
            
            .content {
              padding: 40px 30px;
            }
            
            h2 {
              color: #1a1a1a;
              font-size: 24px;
              font-weight: 700;
              margin: 0 0 20px 0;
              text-align: center;
            }
            
            .position-badge {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              display: inline-block;
              padding: 12px 24px;
              border-radius: 30px;
              font-size: 18px;
              font-weight: 600;
              margin: 20px auto;
              text-align: center;
              width: fit-content;
              display: block;
            }
            
            .message {
              color: #4a5568;
              font-size: 16px;
              line-height: 1.6;
              margin: 20px 0;
            }
            
            .features {
              background: #f7f7f9;
              border-radius: 12px;
              padding: 24px;
              margin: 30px 0;
            }
            
            .feature-item {
              display: flex;
              align-items: center;
              margin: 15px 0;
            }
            
            .feature-icon {
              font-size: 20px;
              margin-right: 15px;
            }
            
            .footer {
              background: #f7f7f9;
              padding: 30px;
              text-align: center;
              border-top: 1px solid #e2e8f0;
            }
            
            .social-links {
              margin: 20px 0;
            }
            
            .social-links a {
              color: #667eea;
              text-decoration: none;
              margin: 0 10px;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="success-icon">✅</div>
              <h1 class="logo">QUIVA</h1>
            </div>
            
            <div class="content">
              <h2>You're Verified! 🎉</h2>
              
              <div class="position-badge">
                #${position} on the Waitlist
              </div>
              
              <p class="message">
                Congratulations! You've successfully secured your spot on the Quiva Creator Waitlist. 
                You're among the first creators who will shape the future of digital comics and manga.
              </p>
              
              <div class="features">
                <h3 style="margin-top: 0;">What's Coming:</h3>
                <div class="feature-item">
                  <span class="feature-icon">🎨</span>
                  <span>AI-powered comic creation tools</span>
                </div>
                <div class="feature-item">
                  <span class="feature-icon">💎</span>
                  <span>NFT minting for your creations</span>
                </div>
                <div class="feature-item">
                  <span class="feature-icon">🌍</span>
                  <span>Global marketplace for creators</span>
                </div>
                <div class="feature-item">
                  <span class="feature-icon">💰</span>
                  <span>Creator-first revenue sharing</span>
                </div>
              </div>
              
              <p class="message">
                We'll notify you as soon as we're ready to onboard new creators. 
                In the meantime, start preparing your best ideas!
              </p>
            </div>
            
            <div class="footer">
              <div class="social-links">
                <a href="#">Twitter</a>
                <a href="#">Discord</a>
                <a href="#">Instagram</a>
              </div>
              <p style="color: #718096; font-size: 14px;">
                © 2025 Quiva. Building the future of digital creativity.
              </p>
            </div>
          </div>
        </body>
        </html>
      `;
                yield this.transporter.sendMail({
                    from: `"Quiva" <${process.env.EMAIL_FROM || 'noreply@quiva.io'}>`,
                    to: email,
                    subject: `✅ You're #${position} on the Quiva Waitlist!`,
                    html
                });
                console.log(`Welcome email sent to ${email}`);
            }
            catch (error) {
                console.error('Welcome email error:', error);
                // Don't throw here as this is not critical
            }
        });
    }
}
exports.default = new WaitlistEmailService();
