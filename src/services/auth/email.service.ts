import nodemailer, { Transporter } from 'nodemailer';
import OTP from '../../models/OTP.model';

class EmailService {
  private transporter: Transporter;
  private websiteURL: string;

  constructor() {
    this.websiteURL = process.env.WEBSITE_URL || 'http://localhost:3000';
    this.transporter = nodemailer.createTransport({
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
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send OTP email
  async sendOTP(email: string): Promise<{ success: boolean; message: string }> {
    try {
      // Delete any existing OTP for this email
      await OTP.deleteMany({ email: email.toLowerCase() });

      // Generate new OTP
      const code = this.generateOTP();

      // Save OTP to database
      await OTP.create({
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
      await this.transporter.sendMail({
        from: `"Quiva" <${process.env.EMAIL_MAIN_USER}>`,
        to: email,
        subject: `${code} is your Quiva verification code`,
        html
      });

      return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
      console.error('Email error:', error);
      throw new Error('Failed to send OTP');
    }
  }

  // Verify OTP
  async verifyOTP(email: string, code: string): Promise<{ success: boolean; message?: string }> {
    try {
      const otp = await OTP.findOne({
        email: email.toLowerCase(),
        code
      });

      if (!otp) {
        return { success: false, message: 'Invalid or expired code' };
      }

      // Delete OTP after successful verification
      await OTP.deleteOne({ _id: otp._id });

      return { success: true };
    } catch (error) {
      throw new Error('OTP verification failed');
    }
  }
}

export default new EmailService();