import { Response, NextFunction } from 'express';
import User from '../models/User.model';
import { AuthRequest } from '../types';

// Check if user is a creator
export const requireCreatorRole = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    if (user.role !== 'creator') {
      res.status(403).json({
        success: false,
        message: 'Creator access required. Please become a creator first.'
      });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Authorization check failed'
    });
  }
};