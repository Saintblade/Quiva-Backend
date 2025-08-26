// import {
//   S3Client,
//   PutObjectCommand,
//   GetObjectCommand,
//   DeleteObjectCommand,
//   DeleteObjectsCommand,
//   ListObjectsV2Command,
//   HeadObjectCommand
// } from '@aws-sdk/client-s3';
// import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
// import sharp from 'sharp';
// import crypto from 'crypto';

// export class S3Service {
//   private s3Client: S3Client;
//   private bucketName: string;
//   private cloudFrontDomain?: string;

//   constructor() {
//     this.s3Client = new S3Client({
//       region: process.env.AWS_REGION || 'us-east-1',
//       credentials: {
//         accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
//         secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
//       }
//     });

//     this.bucketName = process.env.S3_BUCKET_NAME || 'quiva-comics';
//     this.cloudFrontDomain = process.env.CLOUDFRONT_DOMAIN;
//   }

//   /**
//    * Upload file to S3
//    */
//   async uploadFile(
//     file: Express.Multer.File,
//     key: string,
//     metadata?: Record<string, string>
//   ): Promise<string> {
//     const command = new PutObjectCommand({
//       Bucket: this.bucketName,
//       Key: key,
//       Body: file.buffer,
//       ContentType: file.mimetype,
//       Metadata: metadata,
//       CacheControl: 'max-age=31536000', // 1 year
//       ServerSideEncryption: 'AES256'
//     });

//     await this.s3Client.send(command);

//     return this.getFileUrl(key);
//   }

//   /**
//    * Upload comic page with multiple resolutions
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
//     desktopUrl: string;
//     metadata: {
//       width: number;
//       height: number;
//       size: number;
//     };
//   }> {
//     const baseKey = `comics/${comicId}/chapter-${chapterNumber}/page-${pageNumber}`;
    
//     // Get image metadata
//     const image = sharp(file.buffer);
//     const metadata = await image.metadata();

//     // Generate different resolutions
//     const [thumbnail, mobile, desktop] = await Promise.all([
//       // Thumbnail: 200x300
//       image.clone()
//         .resize(200, 300, { fit: 'cover' })
//         .webp({ quality: 80 })
//         .toBuffer(),
      
//       // Mobile: 768px wide
//       image.clone()
//         .resize(768, null, { withoutEnlargement: true })
//         .webp({ quality: 85 })
//         .toBuffer(),
      
//       // Desktop: 1920px wide
//       image.clone()
//         .resize(1920, null, { withoutEnlargement: true })
//         .webp({ quality: 90 })
//         .toBuffer()
//     ]);

//     // Upload all versions
//     const [originalUrl, thumbnailUrl, mobileUrl, desktopUrl] = await Promise.all([
//       this.uploadBuffer(file.buffer, `${baseKey}/original.${this.getExtension(file.mimetype)}`, file.mimetype),
//       this.uploadBuffer(thumbnail, `${baseKey}/thumbnail.webp`, 'image/webp'),
//       this.uploadBuffer(mobile, `${baseKey}/mobile.webp`, 'image/webp'),
//       this.uploadBuffer(desktop, `${baseKey}/desktop.webp`, 'image/webp')
//     ]);

//     return {
//       originalUrl,
//       thumbnailUrl,
//       mobileUrl,
//       desktopUrl,
//       metadata: {
//         width: metadata.width || 0,
//         height: metadata.height || 0,
//         size: file.size
//       }
//     };
//   }

//   /**
//    * Upload buffer to S3
//    */
//   private async uploadBuffer(
//     buffer: Buffer,
//     key: string,
//     contentType: string
//   ): Promise<string> {
//     const command = new PutObjectCommand({
//       Bucket: this.bucketName,
//       Key: key,
//       Body: buffer,
//       ContentType: contentType,
//       CacheControl: 'max-age=31536000',
//       ServerSideEncryption: 'AES256'
//     });

//     await this.s3Client.send(command);

//     return this.getFileUrl(key);
//   }

//   /**
//    * Generate presigned URL for direct upload
//    */
//   async getPresignedUploadUrl(
//     key: string,
//     contentType: string,
//     expiresIn: number = 3600 // 1 hour
//   ): Promise<{
//     uploadUrl: string;
//     fileUrl: string;
//   }> {
//     const command = new PutObjectCommand({
//       Bucket: this.bucketName,
//       Key: key,
//       ContentType: contentType,
//       ServerSideEncryption: 'AES256'
//     });

//     const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn });

//     return {
//       uploadUrl,
//       fileUrl: this.getFileUrl(key)
//     };
//   }

//   /**
//    * Generate presigned URL for private file access
//    */
//   async getPresignedReadUrl(
//     key: string,
//     expiresIn: number = 3600
//   ): Promise<string> {
//     const command = new GetObjectCommand({
//       Bucket: this.bucketName,
//       Key: key
//     });

//     return getSignedUrl(this.s3Client, command, { expiresIn });
//   }

//   /**
//    * Delete file from S3
//    */
//   async deleteFile(key: string): Promise<void> {
//     const command = new DeleteObjectCommand({
//       Bucket: this.bucketName,
//       Key: key
//     });

//     await this.s3Client.send(command);
//   }

//   /**
//    * Delete multiple files
//    */
//   async deleteFiles(keys: string[]): Promise<void> {
//     if (keys.length === 0) return;

//     const command = new DeleteObjectsCommand({
//       Bucket: this.bucketName,
//       Delete: {
//         Objects: keys.map(key => ({ Key: key }))
//       }
//     });

//     await this.s3Client.send(command);
//   }

//   /**
//    * Delete entire folder
//    */
//   async deleteFolder(prefix: string): Promise<void> {
//     // List all objects with prefix
//     const listCommand = new ListObjectsV2Command({
//       Bucket: this.bucketName,
//       Prefix: prefix
//     });

//     const response = await this.s3Client.send(listCommand);
    
//     if (response.Contents && response.Contents.length > 0) {
//       const keys = response.Contents.map(obj => obj.Key!);
//       await this.deleteFiles(keys);
//     }
//   }

//   /**
//    * Check if file exists
//    */
//   async fileExists(key: string): Promise<boolean> {
//     try {
//       const command = new HeadObjectCommand({
//         Bucket: this.bucketName,
//         Key: key
//       });

//       await this.s3Client.send(command);
//       return true;
//     } catch (error) {
//       return false;
//     }
//   }

//   /**
//    * List files in a folder
//    */
//   async listFiles(
//     prefix: string,
//     maxKeys: number = 1000
//   ): Promise<{
//     files: Array<{
//       key: string;
//       size: number;
//       lastModified: Date;
//     }>;
//     hasMore: boolean;
//   }> {
//     const command = new ListObjectsV2Command({
//       Bucket: this.bucketName,
//       Prefix: prefix,
//       MaxKeys: maxKeys
//     });

//     const response = await this.s3Client.send(command);

//     const files = (response.Contents || []).map(obj => ({
//       key: obj.Key!,
//       size: obj.Size || 0,
//       lastModified: obj.LastModified || new Date()
//     }));

//     return {
//       files,
//       hasMore: response.IsTruncated || false
//     };
//   }

//   /**
//    * Copy file within S3
//    */
//   async copyFile(sourceKey: string, destinationKey: string): Promise<string> {
//     const command = new PutObjectCommand({
//       Bucket: this.bucketName,
//       Key: destinationKey,
//       CopySource: `${this.bucketName}/${sourceKey}`,
//       ServerSideEncryption: 'AES256'
//     });

//     await this.s3Client.send(command);

//     return this.getFileUrl(destinationKey);
//   }

//   /**
//    * Get file URL
//    */
//   private getFileUrl(key: string): string {
//     if (this.cloudFrontDomain) {
//       return `https://${this.cloudFrontDomain}/${key}`;
//     }
//     return `https://${this.bucketName}.s3.amazonaws.com/${key}`;
//   }

//   /**
//    * Get file extension from MIME type
//    */
//   private getExtension(mimeType: string): string {
//     const extensions: Record<string, string> = {
//       'image/jpeg': 'jpg',
//       'image/png': 'png',
//       'image/gif': 'gif',
//       'image/webp': 'webp',
//       'application/pdf': 'pdf'
//     };
//     return extensions[mimeType] || 'bin';
//   }

//   /**
//    * Generate unique key for file
//    */
//   generateUniqueKey(prefix: string, extension: string): string {
//     const timestamp = Date.now();
//     const random = crypto.randomBytes(8).toString('hex');
//     return `${prefix}/${timestamp}-${random}.${extension}`;
//   }

//   /**
//    * Get bucket analytics
//    */
//   async getBucketStats(): Promise<{
//     totalSize: number;
//     fileCount: number;
//   }> {
//     const command = new ListObjectsV2Command({
//       Bucket: this.bucketName
//     });

//     let totalSize = 0;
//     let fileCount = 0;
//     let continuationToken: string | undefined;

//     do {
//       const response = await this.s3Client.send(
//         new ListObjectsV2Command({
//           Bucket: this.bucketName,
//           ContinuationToken: continuationToken
//         })
//       );

//       if (response.Contents) {
//         fileCount += response.Contents.length;
//         totalSize += response.Contents.reduce((sum, obj) => sum + (obj.Size || 0), 0);
//       }

//       continuationToken = response.NextContinuationToken;
//     } while (continuationToken);

//     return { totalSize, fileCount };
//   }
// }