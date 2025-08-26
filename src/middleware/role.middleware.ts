// import { Request, Response, NextFunction } from 'express';
// import { UserRole } from '../types';

// /**
//  * Check if user has required role
//  */
// export const requireRole = (role: UserRole | UserRole[]) => {
//   return (req: Request, res: Response, next: NextFunction): void => {
//     if (!req.user) {
//       res.status(401).json({
//         success: false,
//         error: {
//           code: 'NOT_AUTHENTICATED',
//           message: 'Authentication required'
//         }
//       });
//       return;
//     }

//     const allowedRoles = Array.isArray(role) ? role : [role];
    
//     if (!allowedRoles.includes(req.user.role)) {
//       res.status(403).json({
//         success: false,
//         error: {
//           code: 'INSUFFICIENT_PERMISSIONS',
//           message: `This action requires ${allowedRoles.join(' or ')} role`
//         }
//       });
//       return;
//     }

//     next();
//   };
// };

// /**
//  * Require creator role
//  */
// export const requireCreator = (req: Request, res: Response, next: NextFunction): void => {
//   if (!req.user) {
//     res.status(401).json({
//       success: false,
//       error: {
//         code: 'NOT_AUTHENTICATED',
//         message: 'Authentication required'
//       }
//     });
//     return;
//   }

//   if (req.user.role !== 'creator') {
//     res.status(403).json({
//       success: false,
//       error: {
//         code: 'CREATOR_ONLY',
//         message: 'This feature is only available for creators'
//       }
//     });
//     return;
//   }

//   // Check if creator profile is verified
//   if (req.user.creatorProfile && !req.user.creatorProfile.verified) {
//     res.status(403).json({
//       success: false,
//       error: {
//         code: 'CREATOR_NOT_VERIFIED',
//         message: 'Your creator account needs to be verified'
//       }
//     });
//     return;
//   }

//   next();
// };

// /**
//  * Require admin role
//  */
// export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
//   if (!req.user) {
//     res.status(401).json({
//       success: false,
//       error: {
//         code: 'NOT_AUTHENTICATED',
//         message: 'Authentication required'
//       }
//     });
//     return;
//   }

//   if (req.user.role !== 'admin') {
//     res.status(403).json({
//       success: false,
//       error: {
//         code: 'ADMIN_ONLY',
//         message: 'Administrative privileges required'
//       }
//     });
//     return;
//   }

//   next();
// };

// /**
//  * Check resource ownership
//  */
// export const checkOwnership = (resourceField: string = 'userId') => {
//   return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
//     if (!req.user) {
//       res.status(401).json({
//         success: false,
//         error: {
//           code: 'NOT_AUTHENTICATED',
//           message: 'Authentication required'
//         }
//       });
//       return;
//     }

//     const resourceUserId = req.params[resourceField] || req.body[resourceField];
    
//     if (!resourceUserId) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'RESOURCE_ID_MISSING',
//           message: 'Resource identifier not provided'
//         }
//       });
//       return;
//     }

//     // Admin can access any resource
//     if (req.user.role === 'admin') {
//       next();
//       return;
//     }

//     // Check ownership
//     if (resourceUserId !== req.user.id) {
//       res.status(403).json({
//         success: false,
//         error: {
//           code: 'FORBIDDEN',
//           message: 'You do not have permission to access this resource'
//         }
//       });
//       return;
//     }

//     next();
//   };
// };

// /**
//  * Check if user can modify resource
//  */
// export const canModifyResource = (Model: any, idField: string = 'id') => {
//   return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
//     if (!req.user) {
//       res.status(401).json({
//         success: false,
//         error: {
//           code: 'NOT_AUTHENTICATED',
//           message: 'Authentication required'
//         }
//       });
//       return;
//     }

//     const resourceId = req.params[idField];
//     if (!resourceId) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'RESOURCE_ID_MISSING',
//           message: 'Resource ID not provided'
//         }
//       });
//       return;
//     }

//     try {
//       const resource = await Model.findById(resourceId);
      
//       if (!resource) {
//         res.status(404).json({
//           success: false,
//           error: {
//             code: 'RESOURCE_NOT_FOUND',
//             message: 'Resource not found'
//           }
//         });
//         return;
//       }

//       // Check ownership
//       const ownerId = resource.userId || resource.creatorId || resource.ownerId;
      
//       if (req.user.role !== 'admin' && ownerId?.toString() !== req.user.id) {
//         res.status(403).json({
//           success: false,
//           error: {
//             code: 'FORBIDDEN',
//             message: 'You do not have permission to modify this resource'
//           }
//         });
//         return;
//       }

//       // Attach resource to request for use in controller
//       req.resource = resource;
//       next();
//     } catch (error) {
//       res.status(500).json({
//         success: false,
//         error: {
//           code: 'RESOURCE_CHECK_FAILED',
//           message: 'Failed to verify resource ownership'
//         }
//       });
//     }
//   };
// };

// /**
//  * Check subscription status (for premium features)
//  */
// export const requireSubscription = (tier: 'basic' | 'pro' | 'premium' = 'basic') => {
//   return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
//     if (!req.user) {
//       res.status(401).json({
//         success: false,
//         error: {
//           code: 'NOT_AUTHENTICATED',
//           message: 'Authentication required'
//         }
//       });
//       return;
//     }

//     // Here you would check user's subscription status
//     // For now, we'll allow all authenticated users
    
//     // Example subscription check:
//     // const subscription = await Subscription.findOne({ userId: req.user.id, active: true });
//     // if (!subscription || subscription.tier < requiredTier) {
//     //   return res.status(403).json({...});
//     // }

//     next();
//   };
// };