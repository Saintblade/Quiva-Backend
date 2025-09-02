"use strict";
// import { Request, Response, NextFunction } from 'express';
// import Joi, { Schema, ValidationError } from 'joi';
// /**
//  * Validate request body against schema
//  */
// export const validateBody = (schema: Schema) => {
//   return (req: Request, res: Response, next: NextFunction): void => {
//     const { error, value } = schema.validate(req.body, {
//       abortEarly: false,
//       stripUnknown: true
//     });
//     if (error) {
//       const errors = error.details.map(detail => ({
//         field: detail.path.join('.'),
//         message: detail.message
//       }));
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'VALIDATION_ERROR',
//           message: 'Invalid request data',
//           details: errors
//         }
//       });
//       return;
//     }
//     req.body = value;
//     next();
//   };
// };
// /**
//  * Validate request params
//  */
// export const validateParams = (schema: Schema) => {
//   return (req: Request, res: Response, next: NextFunction): void => {
//     const { error, value } = schema.validate(req.params);
//     if (error) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'INVALID_PARAMS',
//           message: error.details[0].message
//         }
//       });
//       return;
//     }
//     req.params = value;
//     next();
//   };
// };
// /**
//  * Validate request query
//  */
// export const validateQuery = (schema: Schema) => {
//   return (req: Request, res: Response, next: NextFunction): void => {
//     const { error, value } = schema.validate(req.query);
//     if (error) {
//       res.status(400).json({
//         success: false,
//         error: {
//           code: 'INVALID_QUERY',
//           message: error.details[0].message
//         }
//       });
//       return;
//     }
//     req.query = value;
//     next();
//   };
// };
// // Reusable validation schemas
// export const schemas = {
//   mongoId: Joi.string().regex(/^[0-9a-fA-F]{24}$/),
//   email: Joi.string().email().lowercase(),
//   walletAddress: Joi.string().regex(/^0x[a-fA-F0-9]{40}$/),
//   pagination: Joi.object({
//     page: Joi.number().integer().min(1).default(1),
//     limit: Joi.number().integer().min(1).max(100).default(20),
//     sortBy: Joi.string(),
//     order: Joi.string().valid('asc', 'desc').default('desc')
//   })
// };
