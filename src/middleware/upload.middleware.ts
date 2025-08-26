// import multer, { FileFilterCallback } from 'multer';
// import { Request, Response, NextFunction } from 'express';
// import path from 'path';
// import crypto from 'crypto';

// // File type configurations
// const IMAGE_MIME_TYPES = [
//   'image/jpeg',
//   'image/jpg',
//   'image/png',
//   'image/gif',
//   'image/webp'
// ];

// const DOCUMENT_MIME_TYPES = [
//   'application/pdf',
//   'application/epub+zip',
//   'application/x-cbz',
//   'application/x-cbr'
// ];

// const VIDEO_MIME_TYPES = [
//   'video/mp4',
//   'video/webm',
//   'video/ogg'
// ];

// // File size limits (in bytes)
// const FILE_SIZE_LIMITS = {
//   image: 10 * 1024 * 1024,        // 10MB
//   document: 100 * 1024 * 1024,    // 100MB
//   video: 500 * 1024 * 1024,       // 500MB
//   avatar: 5 * 1024 * 1024,        // 5MB
//   comicPage: 20 * 1024 * 1024,    // 20MB
//   comicArchive: 500 * 1024 * 1024 // 500MB
// };

// /**
//  * Generate unique filename
//  */
// const generateFilename = (originalname: string): string => {
//   const timestamp = Date.now();
//   const random = crypto.randomBytes(8).toString('hex');
//   const extension = path.extname(originalname);
//   return `${timestamp}-${random}${extension}`;
// };

// /**
//  * Create file filter for specific file types
//  */
// const createFileFilter = (allowedMimeTypes: string[]) => {
//   return (req: Request, file: Express.Multer.File, cb: FileFilterCallback): void => {
//     if (allowedMimeTypes.includes(file.mimetype)) {
//       cb(null, true);
//     } else {
//       cb(new Error(`Invalid file type. Allowed types: ${allowedMimeTypes.join(', ')}`));
//     }
//   };
// };

// /**
//  * Memory storage configuration (for cloud uploads)
//  */
// const memoryStorage = multer.memoryStorage();

// /**
//  * Disk storage configuration (for local storage)
//  */
// const diskStorage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     let uploadPath = 'uploads/';
    
//     if (file.fieldname === 'avatar') {
//       uploadPath += 'avatars/';
//     } else if (file.fieldname === 'cover') {
//       uploadPath += 'covers/';
//     } else if (file.fieldname === 'pages') {
//       uploadPath += 'pages/';
//     } else {
//       uploadPath += 'misc/';
//     }
    
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     cb(null, generateFilename(file.originalname));
//   }
// });

// /**
//  * Upload single image
//  */
// export const uploadSingleImage = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.image
//   },
//   fileFilter: createFileFilter(IMAGE_MIME_TYPES)
// }).single('image');

// /**
//  * Upload avatar image
//  */
// export const uploadAvatar = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.avatar
//   },
//   fileFilter: createFileFilter(IMAGE_MIME_TYPES)
// }).single('avatar');

// /**
//  * Upload comic cover
//  */
// export const uploadComicCover = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.image
//   },
//   fileFilter: createFileFilter(IMAGE_MIME_TYPES)
// }).single('coverImage');

// /**
//  * Upload multiple comic pages
//  */
// export const uploadComicPages = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.comicPage,
//     files: 100 // Maximum 100 pages at once
//   },
//   fileFilter: createFileFilter(IMAGE_MIME_TYPES)
// }).array('pages', 100);

// /**
//  * Upload comic archive (PDF, CBZ, CBR)
//  */
// export const uploadComicArchive = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.comicArchive
//   },
//   fileFilter: createFileFilter(DOCUMENT_MIME_TYPES)
// }).single('comicFile');

// /**
//  * Upload multiple files with different fields
//  */
// export const uploadComicAssets = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.image,
//     files: 10
//   },
//   fileFilter: createFileFilter([...IMAGE_MIME_TYPES, ...DOCUMENT_MIME_TYPES])
// }).fields([
//   { name: 'cover', maxCount: 1 },
//   { name: 'banner', maxCount: 1 },
//   { name: 'pages', maxCount: 100 },
//   { name: 'thumbnails', maxCount: 100 }
// ]);

// /**
//  * Generic file upload with custom configuration
//  */
// export const createUploadMiddleware = (options: {
//   fieldName: string;
//   maxFiles?: number;
//   fileTypes?: string[];
//   maxSize?: number;
//   storage?: 'memory' | 'disk';
// }) => {
//   const {
//     fieldName,
//     maxFiles = 1,
//     fileTypes = IMAGE_MIME_TYPES,
//     maxSize = FILE_SIZE_LIMITS.image,
//     storage = 'memory'
//   } = options;

//   const multerConfig = {
//     storage: storage === 'memory' ? memoryStorage : diskStorage,
//     limits: {
//       fileSize: maxSize,
//       files: maxFiles
//     },
//     fileFilter: createFileFilter(fileTypes)
//   };

//   if (maxFiles === 1) {
//     return multer(multerConfig).single(fieldName);
//   } else {
//     return multer(multerConfig).array(fieldName, maxFiles);
//   }
// };

// /**
//  * File validation middleware
//  */
// export const validateFiles = (req: Request, res: Response, next: NextFunction): void => {
//   if (!req.file && !req.files) {
//     res.status(400).json({
//       success: false,
//       error: {
//         code: 'NO_FILES',
//         message: 'No files uploaded'
//       }
//     });
//     return;
//   }

//   // Additional validation can be added here
//   next();
// };

// /**
//  * Clean up uploaded files on error
//  */
// export const cleanupFiles = (req: Request, res: Response, next: NextFunction): void => {
//   // If there's an error, clean up uploaded files
//   res.on('finish', () => {
//     if (res.statusCode >= 400) {
//       // Clean up logic here if using disk storage
//       // For memory storage, files are automatically cleaned up
//     }
//   });
//   next();
// };

// /**
//  * Check file dimensions for images
//  */
// export const validateImageDimensions = (options: {
//   minWidth?: number;
//   minHeight?: number;
//   maxWidth?: number;
//   maxHeight?: number;
//   aspectRatio?: number;
// }) => {
//   return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
//     if (!req.file && !req.files) {
//       next();
//       return;
//     }

//     try {
//       const sharp = require('sharp');
//       const files = req.file ? [req.file] : Object.values(req.files || {}).flat();

//       for (const file of files) {
//         if (!IMAGE_MIME_TYPES.includes(file.mimetype)) continue;

//         const metadata = await sharp(file.buffer).metadata();
//         const { width = 0, height = 0 } = metadata;

//         if (options.minWidth && width < options.minWidth) {
//           res.status(400).json({
//             success: false,
//             error: {
//               code: 'IMAGE_TOO_SMALL',
//               message: `Image width must be at least ${options.minWidth}px`
//             }
//           });
//           return;
//         }

//         if (options.minHeight && height < options.minHeight) {
//           res.status(400).json({
//             success: false,
//             error: {
//               code: 'IMAGE_TOO_SMALL',
//               message: `Image height must be at least ${options.minHeight}px`
//             }
//           });
//           return;
//         }

//         if (options.maxWidth && width > options.maxWidth) {
//           res.status(400).json({
//             success: false,
//             error: {
//               code: 'IMAGE_TOO_LARGE',
//               message: `Image width must not exceed ${options.maxWidth}px`
//             }
//           });
//           return;
//         }

//         if (options.maxHeight && height > options.maxHeight) {
//           res.status(400).json({
//             success: false,
//             error: {
//               code: 'IMAGE_TOO_LARGE',
//               message: `Image height must not exceed ${options.maxHeight}px`
//             }
//           });
//           return;
//         }

//         if (options.aspectRatio) {
//           const ratio = width / height;
//           const tolerance = 0.1;
//           if (Math.abs(ratio - options.aspectRatio) > tolerance) {
//             res.status(400).json({
//               success: false,
//               error: {
//                 code: 'INVALID_ASPECT_RATIO',
//                 message: `Image aspect ratio must be approximately ${options.aspectRatio}:1`
//               }
//             });
//             return;
//           }
//         }
//       }

//       next();
//     } catch (error) {
//       res.status(500).json({
//         success: false,
//         error: {
//           code: 'IMAGE_VALIDATION_FAILED',
//           message: 'Failed to validate image dimensions'
//         }
//       });
//     }
//   };
// };

// /**
//  * File sanitization middleware
//  */
// export const sanitizeFilename = (req: Request, res: Response, next: NextFunction): void => {
//   const sanitize = (filename: string): string => {
//     return filename
//       .replace(/[^a-zA-Z0-9.-]/g, '_')
//       .replace(/_{2,}/g, '_')
//       .toLowerCase();
//   };

//   if (req.file) {
//     req.file.originalname = sanitize(req.file.originalname);
//   }

//   if (req.files) {
//     if (Array.isArray(req.files)) {
//       req.files.forEach(file => {
//         file.originalname = sanitize(file.originalname);
//       });
//     } else {
//       Object.values(req.files).flat().forEach(file => {
//         file.originalname = sanitize(file.originalname);
//       });
//     }
//   }

//   next();
// };

// // Export a default upload middleware for general use
// export const upload = multer({
//   storage: memoryStorage,
//   limits: {
//     fileSize: FILE_SIZE_LIMITS.image
//   }
// });