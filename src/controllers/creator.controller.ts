import { Request, Response } from 'express';
import User from '../models/User.model';
import { AuthRequest } from '../types';

interface BecomeCreatorRequest {
  penName: string;
  genres: string[];
  experience?: string;
  motivation?: string;
}

interface CreatorDashboardResponse {
  totalComics: number;
  totalViews: number;
  totalEarnings: number;
  followers: number;
}

class CreatorController {
  // Check if user can become creator
  async checkCreatorEligibility(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await User.findById(req.userId);
      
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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Upgrade user to creator
  async becomeCreator(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { penName, genres, experience, motivation }: BecomeCreatorRequest = req.body;

      // Validate required fields
      if (!penName || !genres || genres.length === 0) {
        res.status(400).json({
          success: false,
          message: 'Pen name and at least one genre are required'
        });
        return;
      }

      const user = await User.findById(req.userId);
      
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

      await user.save();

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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get creator dashboard data (placeholder for now)
  async getDashboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await User.findById(req.userId);
      
      if (!user || user.role !== 'creator') {
        res.status(403).json({
          success: false,
          message: 'Creator access required'
        });
        return;
      }

      // For MVP, return mock data
      // In production, this would fetch actual comic stats
      const dashboardData: CreatorDashboardResponse = {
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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update creator profile
  async updateCreatorProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { penName, genres } = req.body;

      const user = await User.findById(req.userId);
      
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
      if (penName) user.creatorProfile.penName = penName;
      if (genres && genres.length > 0) user.creatorProfile.genres = genres;

      await user.save();

      res.json({
        success: true,
        message: 'Creator profile updated',
        creatorProfile: user.creatorProfile
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

export default new CreatorController();