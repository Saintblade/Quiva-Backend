"use strict";
// import { Request, Response, NextFunction } from 'express';
// export class AppError extends Error {
//   statusCode: number;
//   code: string;
//   isOperational: boolean;
//   constructor(message: string, statusCode: number, code: string) {
//     super(message);
//     this.statusCode = statusCode;
//     this.code = code;
//     this.isOperational = true;
//     Error.captureStackTrace(this, this.constructor);
//   }
// }
// export const errorHandler = (
//   err: any,
//   req: Request,
//   res: Response,
//   next: NextFunction
// ): void => {
//   let { statusCode = 500, message, code = 'INTERNAL_ERROR' } = err;
//   // Log error
//   console.error({
//     error: err,
//     request: {
//       method: req.method,
//       url: req.url,
//       body: req.body,
//       params: req.params,
//       query: req.query,
//       headers: req.headers
//     }
//   });
//   // Don't leak error details in production
//   if (process.env.NODE_ENV === 'production' && !err.isOperational) {
//     statusCode = 500;
//     message = 'Something went wrong';
//     code = 'INTERNAL_ERROR';
//   }
//   res.status(statusCode).json({
//     success: false,
//     error: {
//       code,
//       message,
//       ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
//     }
//   });
// };
// export const notFound = (req: Request, res: Response, next: NextFunction): void => {
//   const error = new AppError(`Not found - ${req.originalUrl}`, 404, 'NOT_FOUND');
//   next(error);
// };
// export const asyncHandler = (fn: Function) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     Promise.resolve(fn(req, res, next)).catch(next);
//   };
// };
