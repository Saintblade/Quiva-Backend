// import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
// import sharp from 'sharp';
// import { Readable } from 'stream';

// export class CloudinaryService {
//   constructor() {
//     cloudinary.config({
//       cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
//       api_key: process.env.CLOUDINARY_API_KEY!,
//       api_secret: process.env.CLOUDINARY_API_SECRET!,
//       secure: true
//     });
//   }

//   /**
//    * Upload image to Cloudinary
//    */
//   async uploadImage(
//     file: Express.Multer.File,
//     folder: string
//   ): Promise<string> {
//     return new Promise((resolve, reject) => {
//       const uploadStream = cloudinary.uploader.upload_stream(
//         {
//           folder,
//           resource_type: 'image',
//           allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
//           transformation: [
//             { quality: 'auto:best' },
//             { fetch_format: 'auto' }
//           ],
//           eager: [
//             { width: 300, height: 400, crop: 'fill' }, // Thumbnail
//             { width: 768, height: 1024, crop: 'fill' }, // Medium
//             { width: 1920, height: 2560, crop: 'fill' } // Full
//           ]
//         },
//         (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
//           if (error) {
//             console.error('Cloudinary upload error:', error);
//             reject(new Error('Failed to upload image'));
//           } else if (result) {
//             resolve(result.secure_url);
//           }
//         }
//       );

//       const stream = Readable.from(file.buffer);
//       stream.pipe(uploadStream);
//     });
//   }

//   /**
//    * Upload multiple images
//    */
//   async uploadMultiple(
//     files: Express.Multer.File[],
//     folder: string
//   ): Promise<string[]> {
//     const uploadPromises = files.map(file => this.uploadImage(file, folder));
//     return Promise.all(uploadPromises);
//   }

//   /**
//    * Upload comic page with optimization
//    */
//   async uploadComicPage(
//     file: Express.Multer.File,
//     comicId: string,
//     chapterNumber: number,
//     pageNumber: number
//   ): Promise<{
//     originalUrl: string;
//     thumbnailUrl: string;
//     mobileUrl: string;
//     width: number;
//     height: number;
//   }> {
//     // Get image metadata
//     const metadata = await sharp(file.buffer).metadata();
//     const width = metadata.width || 1920;
//     const height = metadata.height || 2560;

//     return new Promise((resolve, reject) => {
//       const folder = `comics/${comicId}/chapter-${chapterNumber}`;
//       const publicId = `page-${pageNumber}`;

//       const uploadStream = cloudinary.uploader.upload_stream(
//         {
//           folder,
//           public_id: publicId,
//           resource_type: 'image',
//           overwrite: true,
//           transformation: [
//             { quality: 'auto:best' },
//             { fetch_format: 'auto' }
//           ],
//           eager: [
//             { 
//               width: 200, 
//               height: 300, 
//               crop: 'fill',
//               quality: 'auto:low',
//               format: 'webp'
//             }, // Thumbnail
//             { 
//               width: 768, 
//               crop: 'scale',
//               quality: 'auto:good',
//               format: 'webp'
//             }, // Mobile
//             { 
//               width: 1920, 
//               crop: 'scale',
//               quality: 'auto:best',
//               format: 'webp'
//             } // Desktop
//           ]
//         },
//         (error, result) => {
//           if (error) {
//             reject(new Error('Failed to upload comic page'));
//           } else if (result) {
//             resolve({
//               originalUrl: result.secure_url,
//               thumbnailUrl: result.eager[0].secure_url,
//               mobileUrl: result.eager[1].secure_url,
//               width,
//               height
//             });
//           }
//         }
//       );

//       const stream = Readable.from(file.buffer);
//       stream.pipe(uploadStream);
//     });
//   }

//   /**
//    * Generate thumbnail from existing image
//    */
//   async generateThumbnail(imageUrl: string): Promise<string> {
//     const publicId = this.extractPublicId(imageUrl);
    
//     return cloudinary.url(publicId, {
//       width: 300,
//       height: 400,
//       crop: 'fill',
//       quality: 'auto',
//       format: 'webp',
//       secure: true
//     });
//   }

//   /**
//    * Delete image from Cloudinary
//    */
//   async deleteImage(imageUrl: string): Promise<void> {
//     const publicId = this.extractPublicId(imageUrl);
    
//     return new Promise((resolve, reject) => {
//       cloudinary.uploader.destroy(publicId, (error, result) => {
//         if (error) {
//           reject(new Error('Failed to delete image'));
//         } else {
//           resolve();
//         }
//       });
//     });
//   }

//   /**
//    * Delete multiple images
//    */
//   async deleteMultiple(imageUrls: string[]): Promise<void> {
//     const publicIds = imageUrls.map(url => this.extractPublicId(url));
    
//     return new Promise((resolve, reject) => {
//       cloudinary.api.delete_resources(publicIds, (error, result) => {
//         if (error) {
//           reject(new Error('Failed to delete images'));
//         } else {
//           resolve();
//         }
//       });
//     });
//   }

//   /**
//    * Upload PDF and convert to images
//    */
//   async uploadPDF(
//     file: Express.Multer.File,
//     comicId: string
//   ): Promise<string[]> {
//     return new Promise((resolve, reject) => {
//       const folder = `comics/${comicId}/pdf-pages`;

//       const uploadStream = cloudinary.uploader.upload_stream(
//         {
//           folder,
//           resource_type: 'auto',
//           pages: true,
//           format: 'jpg'
//         },
//         async (error, result) => {
//           if (error) {
//             reject(new Error('Failed to upload PDF'));
//           } else if (result) {
//             // Generate URLs for each page
//             const pageUrls: string[] = [];
//             const pageCount = result.pages || 1;
            
//             for (let i = 1; i <= pageCount; i++) {
//               const pageUrl = cloudinary.url(result.public_id, {
//                 page: i,
//                 format: 'jpg',
//                 quality: 'auto:best',
//                 secure: true
//               });
//               pageUrls.push(pageUrl);
//             }
            
//             resolve(pageUrls);
//           }
//         }
//       );

//       const stream = Readable.from(file.buffer);
//       stream.pipe(uploadStream);
//     });
//   }

//   /**
//    * Get optimized URL for different devices
//    */
//   getOptimizedUrl(
//     imageUrl: string,
//     options: {
//       width?: number;
//       height?: number;
//       quality?: string;
//       format?: string;
//     }
//   ): string {
//     const publicId = this.extractPublicId(imageUrl);
    
//     return cloudinary.url(publicId, {
//       width: options.width,
//       height: options.height,
//       crop: options.width && options.height ? 'fill' : 'scale',
//       quality: options.quality || 'auto',
//       format: options.format || 'auto',
//       secure: true,
//       fetch_format: 'auto'
//     });
//   }

//   /**
//    * Create animated GIF from comic pages
//    */
//   async createPreviewGIF(
//     pageUrls: string[],
//     comicId: string
//   ): Promise<string> {
//     const publicIds = pageUrls.slice(0, 5).map(url => this.extractPublicId(url));
    
//     return new Promise((resolve, reject) => {
//       cloudinary.uploader.multi(
//         publicIds.join(';'),
//         {
//           folder: `comics/${comicId}`,
//           public_id: 'preview',
//           resource_type: 'image',
//           transformation: [
//             { width: 300, height: 400, crop: 'fill' },
//             { delay: 1000 } // 1 second per frame
//           ],
//           format: 'gif'
//         },
//         (error, result) => {
//           if (error) {
//             reject(new Error('Failed to create preview GIF'));
//           } else if (result) {
//             resolve(result.secure_url);
//           }
//         }
//       );
//     });
//   }

//   /**
//    * Extract public ID from Cloudinary URL
//    */
//   private extractPublicId(url: string): string {
//     const parts = url.split('/');
//     const filename = parts[parts.length - 1];
//     const publicId = filename.split('.')[0];
//     const folder = parts.slice(parts.indexOf('upload') + 2, -1).join('/');
//     return folder ? `${folder}/${publicId}` : publicId;
//   }

//   /**
//    * Get upload preset for direct browser uploads
//    */
//   getUploadPreset(): {
//     cloudName: string;
//     uploadPreset: string;
//     apiKey: string;
//   } {
//     return {
//       cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
//       uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || 'quiva-comics',
//       apiKey: process.env.CLOUDINARY_API_KEY!
//     };
//   }
// }