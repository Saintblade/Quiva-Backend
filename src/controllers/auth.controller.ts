import { Request, Response } from 'express';
import { ethers } from 'ethers';
import User from '../models/User.model';
import emailService from '../services/auth/email.service';
import jwtService from '../services/auth/jwt.service';
import {
  SendOTPRequest,
  VerifyOTPRequest,
  WalletMessageRequest,
  WalletVerifyRequest,
  AuthRequest,
  AuthResponse
} from '../types';

class AuthController {
  // EMAIL AUTHENTICATION
  
  // Send OTP to email
  async sendEmailOTP(req: Request<{}, {}, SendOTPRequest>, res: Response<AuthResponse>): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          success: false,
          message: 'Email is required'
        });
        return;
      }

      // Send OTP
      await emailService.sendOTP(email);

      res.json({
        success: true,
        message: 'Verification code sent to your email'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify OTP and login/register
  async verifyEmailOTP(req: Request<{}, {}, VerifyOTPRequest>, res: Response<AuthResponse>): Promise<void> {
    try {
      const { email, code } = req.body;

      if (!email || !code) {
        res.status(400).json({
          success: false,
          message: 'Email and code are required'
        });
        return;
      }

      // Verify OTP
      const result = await emailService.verifyOTP(email, code);

      if (!result.success) {
        res.status(400).json({
          success: false,
          message: result.message
        });
        return;
      }

      // Find or create user
      let user = await User.findOne({ email: email.toLowerCase() });
      
      if (!user) {
        user = await User.create({
          email: email.toLowerCase(),
          emailVerified: true
        });
      } else {
        user.emailVerified = true;
        user.lastLogin = new Date();
        await user.save();
      }

      // Generate token
      const token = jwtService.generateToken(user._id.toString());

      res.json({
        success: true,
        token,
        user: {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
          username: user.username
        },
        isNewUser: !user.username
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // WALLET AUTHENTICATION

  // Get message to sign
  async getWalletMessage(req: Request<{}, {}, WalletMessageRequest>, res: Response<AuthResponse>): Promise<void> {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        res.status(400).json({
          success: false,
          message: 'Wallet address is required'
        });
        return;
      }

      // Create a simple message to sign
      const message = `Welcome to Quiva!\n\nSign this message to verify your wallet.\n\nWallet: ${walletAddress}\nNonce: ${Date.now()}`;

      res.json({
        success: true,
        message
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Verify wallet signature
  async verifyWalletSignature(req: Request<{}, {}, WalletVerifyRequest>, res: Response<AuthResponse>): Promise<void> {
    try {
      const { walletAddress, message, signature } = req.body;

      if (!walletAddress || !message || !signature) {
        res.status(400).json({
          success: false,
          message: 'Wallet address, message, and signature are required'
        });
        return;
      }

      // Verify signature
      const recoveredAddress = ethers.verifyMessage(message, signature);

      if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
        res.status(400).json({
          success: false,
          message: 'Invalid signature'
        });
        return;
      }

      // Find or create user
      let user = await User.findOne({ 
        walletAddress: walletAddress.toLowerCase() 
      });
      
      if (!user) {
        user = await User.create({
          walletAddress: walletAddress.toLowerCase()
        });
      } else {
        user.lastLogin = new Date();
        await user.save();
      }

      // Generate token
      const token = jwtService.generateToken(user._id.toString());

      res.json({
        success: true,
        token,
        user: {
          id: user._id.toString(),
          walletAddress: user.walletAddress,
          role: user.role,
          username: user.username
        },
        isNewUser: !user.username
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get current user
  async getCurrentUser(req: AuthRequest, res: Response<AuthResponse>): Promise<void> {
    try {
      const user = await User.findById(req.userId);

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
          id: user._id.toString(),
          email: user.email,
          walletAddress: user.walletAddress,
          role: user.role,
          username: user.username
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

export default new AuthController();