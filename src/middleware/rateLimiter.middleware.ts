// import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';
// import RedisStore from 'rate-limit-redis';
// import Redis from 'ioredis';
// import { Request, Response } from 'express';

// // Initialize Redis client
// const redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// /**
//  * Create rate limiter with Redis store
//  */
// const createRateLimiter = (options: {
//   windowMs: number;
//   max: number;
//   message?: string;
//   keyGenerator?: (req: Request) => string;
//   skipSuccessfulRequests?: boolean;
//   skipFailedRequests?: boolean;
// }): RateLimitRequestHandler => {
//   return rateLimit({
//     store: new RedisStore({
//       client: redisClient,
//       prefix: 'rate-limit:'
//     }),
//     windowMs: options.windowMs,
//     max: options.max,
//     message: {
//       success: false,
//       error: {
//         code: 'RATE_LIMIT_EXCEEDED',
//         message: options.message || 'Too many requests, please try again later',
//         retryAfter: options.windowMs / 1000
//       }
//     },
//     standardHeaders: true,
//     legacyHeaders: false,
//     keyGenerator: options.keyGenerator || ((req: Request) => {
//       // Use IP address as default key
//       return req.ip || 'unknown';
//     }),
//     skipSuccessfulRequests: options.skipSuccessfulRequests || false,
//     skipFailedRequests: options.skipFailedRequests || false,
//     handler: (req: Request, res: Response) => {
//       res.status(429).json({
//         success: false,
//         error: {
//           code: 'RATE_LIMIT_EXCEEDED',
//           message: options.message || 'Too many requests, please try again later',
//           retryAfter: Math.round(options.windowMs / 1000)
//         }
//       });
//     }
//   });
// };

// /**
//  * Global rate limiter - applies to all requests
//  */
// export const globalRateLimiter = createRateLimiter({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // 100 requests per window
//   message: 'Too many requests from this IP'
// });

// /**
//  * Strict rate limiter - for sensitive operations
//  */
// export const strictRateLimiter = createRateLimiter({
//   windowMs: 5 * 60 * 1000, // 5 minutes
//   max: 5, // 5 requests per window
//   message: 'Too many attempts, please wait before trying again'
// });

// /**
//  * Auth rate limiter - for authentication endpoints
//  */
// export const authRateLimiter = createRateLimiter({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 10, // 10 attempts per window
//   message: 'Too many authentication attempts',
//   skipSuccessfulRequests: true // Don't count successful logins
// });

// /**
//  * OTP rate limiter - for OTP requests
//  */
// export const otpRateLimiter = createRateLimiter({
//   windowMs: 60 * 1000, // 1 minute
//   max: 1, // 1 request per minute
//   message: 'Please wait before requesting a new verification code',
//   keyGenerator: (req: Request) => {
//     // Rate limit by email or wallet address
//     return req.body.email || req.body.walletAddress || req.ip || 'unknown';
//   }
// });

// /**
//  * Upload rate limiter - for file uploads
//  */
// export const uploadRateLimiter = createRateLimiter({
//   windowMs: 60 * 60 * 1000, // 1 hour
//   max: 50, // 50 uploads per hour
//   message: 'Upload limit exceeded, please try again later'
// });

// /**
//  * API rate limiter - for general API endpoints
//  */
// export const apiRateLimiter = createRateLimiter({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   max: 60, // 60 requests per minute
//   message: 'API rate limit exceeded'
// });

// /**
//  * Creator rate limiter - higher limits for creators
//  */
// export const creatorRateLimiter = createRateLimiter({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   max: 120, // 120 requests per minute (double the normal rate)
//   message: 'Creator API rate limit exceeded',
//   keyGenerator: (req: Request) => {
//     // Rate limit by user ID if authenticated
//     return (req as any).user?.id || req.ip || 'unknown';
//   }
// });

// /**
//  * Dynamic rate limiter based on user role
//  */
// export const dynamicRateLimiter = (req: Request, res: Response, next: Function): void => {
//   const user = (req as any).user;
  
//   let limiter: RateLimitRequestHandler;
  
//   if (!user) {
//     // Unauthenticated users get strict limits
//     limiter = createRateLimiter({
//       windowMs: 5 * 60 * 1000,
//       max: 30,
//       message: 'Please sign in for higher rate limits'
//     });
//   } else if (user.role === 'creator') {
//     // Creators get higher limits
//     limiter = creatorRateLimiter;
//   } else if (user.role === 'admin') {
//     // Admins bypass rate limiting
//     next();
//     return;
//   } else {
//     // Regular users get standard limits
//     limiter = apiRateLimiter;
//   }
  
//   limiter(req, res, next);
// };

// /**
//  * IP-based rate limiter with sliding window
//  */
// export const ipRateLimiter = createRateLimiter({
//   windowMs: 1 * 60 * 1000, // 1 minute
//   max: 30,
//   message: 'Too many requests from this IP address',
//   keyGenerator: (req: Request) => {
//     // Use IP address with user agent for more granular limiting
//     const ip = req.ip || 'unknown';
//     const userAgent = req.headers['user-agent'] || 'unknown';
//     return `${ip}:${userAgent}`;
//   }
// });

// /**
//  * Wallet-based rate limiter
//  */
// export const walletRateLimiter = createRateLimiter({
//   windowMs: 5 * 60 * 1000, // 5 minutes
//   max: 20,
//   message: 'Too many requests from this wallet address',
//   keyGenerator: (req: Request) => {
//     const user = (req as any).user;
//     return user?.walletAddress || req.body.walletAddress || req.ip || 'unknown';
//   }
// });

// /**
//  * Reset rate limit for a specific key
//  */
// export const resetRateLimit = async (key: string): Promise<void> => {
//   await redisClient.del(`rate-limit:${key}`);
// };

// /**
//  * Get remaining requests for a key
//  */
// export const getRateLimitInfo = async (key: string): Promise<{
//   remaining: number;
//   resetTime: Date;
// }> => {
//   const count = await redisClient.get(`rate-limit:${key}`);
//   const ttl = await redisClient.ttl(`rate-limit:${key}`);
  
//   return {
//     remaining: count ? parseInt(count) : 0,
//     resetTime: new Date(Date.now() + ttl * 1000)
//   };
// };

// /**
//  * Custom rate limiter for specific endpoints
//  */
// export const createCustomRateLimiter = (
//   endpoint: string,
//   maxRequests: number,
//   windowMinutes: number
// ): RateLimitRequestHandler => {
//   return createRateLimiter({
//     windowMs: windowMinutes * 60 * 1000,
//     max: maxRequests,
//     message: `Rate limit exceeded for ${endpoint}`,
//     keyGenerator: (req: Request) => {
//       const user = (req as any).user;
//       const identifier = user?.id || req.ip || 'unknown';
//       return `${endpoint}:${identifier}`;
//     }
//   });
// };

// /**
//  * Bypass rate limiting for certain IPs (e.g., monitoring services)
//  */
// export const skipRateLimitForTrustedIPs = (
//   req: Request,
//   res: Response,
//   next: Function
// ): void => {
//   const trustedIPs = (process.env.TRUSTED_IPS || '').split(',').filter(Boolean);
  
//   if (trustedIPs.includes(req.ip || '')) {
//     next();
//     return;
//   }
  
//   // Apply normal rate limiting
//   globalRateLimiter(req, res, next);
// };

// // Export default rate limiter
// export const rateLimiter = globalRateLimiter;