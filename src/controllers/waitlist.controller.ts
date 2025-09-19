import { Request, Response } from 'express';
import crypto from 'crypto';
import Waitlist from '../models/waitlist.model';
import emailService from '../services/waitlist/waitlistEmail.service';

interface WaitlistSignupRequest {
  email: string;
}

class WaitlistController {
  // Submit email to waitlist
  async joinWaitlist(req: Request<{}, {}, WaitlistSignupRequest>, res: Response): Promise<void> {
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
      const existingEntry = await Waitlist.findOne({ 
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
        const newToken = crypto.randomBytes(32).toString('hex');
        existingEntry.verificationToken = newToken;
        existingEntry.tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        await existingEntry.save();

        await emailService.sendWaitlistVerification(email, newToken);

        res.json({
          success: true,
          message: 'Verification email resent. Please check your inbox.'
        });
        return;
      }

      // Generate verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');

      // Create waitlist entry
      const waitlistEntry = await Waitlist.create({
        email: email.toLowerCase(),
        verificationToken,
        tokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        verified: false,
        position: await Waitlist.countDocuments() + 1
      });

      // Send verification email
      await emailService.sendWaitlistVerification(email, verificationToken);

      res.status(201).json({
        success: true,
        message: 'Successfully joined the waitlist! Please check your email to verify.',
        data: {
          email: waitlistEntry.email,
          position: waitlistEntry.position
        }
      });
    } catch (error: any) {
      console.error('Waitlist signup error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to join waitlist. Please try again.'
      });
    }
  }

  // Verify email from link
  async verifyEmail(req: Request, res: Response): Promise<void> {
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
      const waitlistEntry = await Waitlist.findOne({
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
      await waitlistEntry.save();

      // Send welcome email
      await emailService.sendWaitlistWelcome(waitlistEntry.email, waitlistEntry.position);

      // Redirect to success page or return success response
      if (req.headers.accept?.includes('text/html')) {
        // If request is from browser, redirect to success page
        res.redirect(`${process.env.FRONTEND_URL}/waitlist/success?email=${waitlistEntry.email}&position=${waitlistEntry.position}`);
      } else {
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
    } catch (error: any) {
      console.error('Email verification error:', error);
      res.status(500).json({
        success: false,
        message: 'Verification failed. Please try again.'
      });
    }
  }

  // Check waitlist status
  async checkStatus(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.query;

      if (!email) {
        res.status(400).json({
          success: false,
          message: 'Email is required'
        });
        return;
      }

      const waitlistEntry = await Waitlist.findOne({ 
        email: (email as string).toLowerCase() 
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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to check status'
      });
    }
  }

  // Get waitlist stats (admin only)
  async getWaitlistStats(req: Request, res: Response): Promise<void> {
    try {
      const [total, verified, unverified] = await Promise.all([
        Waitlist.countDocuments(),
        Waitlist.countDocuments({ verified: true }),
        Waitlist.countDocuments({ verified: false })
      ]);

      const recentSignups = await Waitlist.find()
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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Failed to get waitlist stats'
      });
    }
  }
}

export default new WaitlistController();