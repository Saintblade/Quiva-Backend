
import jwt from 'jsonwebtoken';
import { JWTPayload } from '../../types';

class JWTService {
  private readonly secret: string;
  private readonly expiresIn: string | number;

  constructor() {
    this.secret = process.env.JWT_SECRET || 'default-secret';
    this.expiresIn = process.env.JWT_EXPIRE || '7d';
  }

  // Generate JWT token
  generateToken(userId: string): string {
    const payload: JWTPayload = { userId };
    
    return jwt.sign(
      payload, 
      this.secret, 
      { expiresIn: this.expiresIn } as jwt.SignOptions
    );
  }

  // Verify token
  verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, this.secret) as JWTPayload;
    } catch (error) {
      return null;
    }
  }
}

export default new JWTService();