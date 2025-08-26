
import { Request, Response } from 'express';
import User from '../models/User.model';
import {
  AuthRequest,
  OnboardingRequest,
  ProfileUpdateRequest,
  CheckUsernameRequest,
  ProfileResponse
} from '../types';

class UserController {
  // Complete onboarding
  async completeOnboarding(req: AuthRequest, res: Response<ProfileResponse>): Promise<void> {
    try {
      const userId = req.userId;
      const { username, displayName, bio, role, penName, genres }: OnboardingRequest = req.body;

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
      const usernameTaken = await User.isUsernameTaken(username, userId);
      if (usernameTaken) {
        res.status(400).json({
          success: false,
          message: 'Username is already taken'
        });
        return;
      }

      // Find user
      const user = await User.findById(userId);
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

      await user.save();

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
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Check username availability
  async checkUsername(req: Request<{}, {}, CheckUsernameRequest>, res: Response): Promise<void> {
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
      const taken = await User.isUsernameTaken(username);

      res.json({
        success: true,
        available: !taken,
        message: taken ? 'Username is taken' : 'Username is available'
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Get user profile
  async getProfile(req: AuthRequest, res: Response<ProfileResponse>): Promise<void> {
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
          id: user.id,
          email: user.email,
          walletAddress: user.walletAddress,
          username: user.username!,
          displayName: user.displayName,
          bio: user.bio,
          avatar: user.avatar,
          role: user.role,
          creatorProfile: user.creatorProfile,
          onboardingCompleted: user.onboardingCompleted
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Update profile
  async updateProfile(req: AuthRequest, res: Response<ProfileResponse>): Promise<void> {
    try {
      const userId = req.userId;
      const { displayName, bio, penName, genres }: ProfileUpdateRequest = req.body;

      const user = await User.findById(userId);
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      // Update fields if provided
      if (displayName !== undefined) user.displayName = displayName;
      if (bio !== undefined) user.bio = bio;

      // Update creator fields if user is a creator
      if (user.role === 'creator' && user.creatorProfile) {
        if (penName !== undefined) user.creatorProfile.penName = penName;
        if (genres !== undefined) user.creatorProfile.genres = genres;
      }

      await user.save();

      res.json({
        success: true,
        message: 'Profile updated successfully',
        user: {
          id: user.id,
          email: user.email,
          walletAddress: user.walletAddress,
          username: user.username!,
          displayName: user.displayName,
          bio: user.bio,
          avatar: user.avatar,
          role: user.role,
          creatorProfile: user.creatorProfile,
          onboardingCompleted: user.onboardingCompleted
        }
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // Upload avatar (simplified for MVP)
  async uploadAvatar(req: AuthRequest, res: Response): Promise<void> {
    try {
      // For MVP, we'll just store a URL or base64 string
      // In production, you'd upload to Cloudinary/S3
      const { avatar } = req.body;

      const user = await User.findById(req.userId);
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      user.avatar = avatar;
      await user.save();

      res.json({
        success: true,
        message: 'Avatar updated successfully',
        avatar: user.avatar
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

export default new UserController();