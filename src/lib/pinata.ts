import { GetCIDResponse, PinataSDK } from "pinata";
import fs from "fs";
import path from "path";

const pinata = new PinataSDK({
  pinataJwt: process.env.PINATA_JWT,
  pinataGateway: process.env.PINATA_GATEWAY_URL,
});

export interface PinataUploadResult {
  id: string;
  group_id: string | null;
  name: string;
  cid: string;
  created_at: string;
  size: number;
  number_of_files: number;
  mime_type: string;
  vectorized: boolean;
  network: string;
}

class PinataService {
  static async uploadFile(filePath: string): Promise<PinataUploadResult> {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      const stats = fs.statSync(filePath);
      if (stats.size > 20 * 1024 * 1024) {
        throw new Error("File exceeds 20MB limit");
      }

      const fileBuffer = fs.readFileSync(filePath);
      const fileName = path.basename(filePath);
      const mimeType = this.getMimeType(filePath);

      const file = new File([fileBuffer], fileName, { type: mimeType });

      const upload = await pinata.upload.public.file(file);

      const url = await pinata.gateways.public.convert(upload.cid);

      console.log(`✅ Uploaded: ${url}`);
      fs.unlinkSync(filePath);

      return upload;
    } catch (error) {
      console.error("Error uploading file:", error);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw error;
    }
  }

  static async getUrl(ipfsHash: string): Promise<GetCIDResponse> {
    try {
      const file = await pinata.gateways.public.get(
        "bafkreiac3t35fklpiwqonav2vj4x2dh6x2zugkdu7dsh6zkaq5jr33lcwy"
      );
      console.log({ file: file.data, content: file.contentType });
      return file;
    } catch (error) {
      console.error("Error unpinning:", error);
      throw new Error("Failed to unpin from Pinata. Check SDK documentation.");
    }
  }
  static async uploadMultipleFiles(
    filePaths: string[]
  ): Promise<PinataUploadResult[]> {
    try {
      const files: File[] = [];
      const validFilePaths: string[] = [];

      for (const filePath of filePaths) {
        if (!fs.existsSync(filePath)) {
          console.warn(`⚠️ File not found: ${filePath}`);
          continue;
        }

        const stats = fs.statSync(filePath);
        if (stats.size > 20 * 1024 * 1024) {
          console.warn(`Skipping large file: ${path.basename(filePath)}`);
          continue;
        }

        const fileBuffer = fs.readFileSync(filePath);
        const fileName = path.basename(filePath);
        const mimeType = this.getMimeType(filePath);

        const file = new File([fileBuffer], fileName, { type: mimeType });
        files.push(file);
        validFilePaths.push(filePath);
      }

      if (files.length === 0) {
        throw new Error("No valid files to upload");
      }

      const upload = await pinata.upload.public.fileArray(files);

      validFilePaths.forEach((filePath) => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });

      console.log(`✅ Uploaded ${files.length} files with CID: ${upload.cid}`);

      return [upload];
    } catch (error) {
      console.error("Error uploading multiple files:", error);
      throw error;
    }
  }

  static async remove(ipfsHash: string): Promise<void> {
    try {
      console.warn(
        "⚠️ Remove method needs implementation based on current SDK"
      );
      console.log(`🗑️ Would unpin: ${ipfsHash}`);
    } catch (error) {
      console.error("Error unpinning:", error);
      throw new Error("Failed to unpin from Pinata. Check SDK documentation.");
    }
  }

  static getMimeType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      // Images
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".bmp": "image/bmp",
      ".ico": "image/x-icon",
      ".tiff": "image/tiff",
      ".tif": "image/tiff",

      // Documents
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".ppt": "application/vnd.ms-powerpoint",
      ".pptx":
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",

      // Text files
      ".txt": "text/plain",
      ".csv": "text/csv",
      ".html": "text/html",
      ".htm": "text/html",
      ".css": "text/css",
      ".js": "text/javascript",
      ".json": "application/json",
      ".xml": "application/xml",

      // Archives
      ".zip": "application/zip",
      ".rar": "application/vnd.rar",
      ".7z": "application/x-7z-compressed",
      ".tar": "application/x-tar",
      ".gz": "application/gzip",

      // Audio
      ".mp3": "audio/mpeg",
      ".wav": "audio/wav",
      ".ogg": "audio/ogg",
      ".m4a": "audio/mp4",
      ".flac": "audio/flac",

      // Video
      ".mp4": "video/mp4",
      ".avi": "video/x-msvideo",
      ".mov": "video/quicktime",
      ".wmv": "video/x-ms-wmv",
      ".flv": "video/x-flv",
      ".webm": "video/webm",
      ".mkv": "video/x-matroska",

      // Fonts
      ".woff": "font/woff",
      ".woff2": "font/woff2",
      ".ttf": "font/ttf",
      ".otf": "font/otf",

      // Application
      ".exe": "application/x-msdownload",
      ".msi": "application/x-msdownload",
      ".apk": "application/vnd.android.package-archive",
      ".dmg": "application/x-apple-diskimage",
    };

    return mimeTypes[ext] || "application/octet-stream";
  }

  // 🔧 Additional helper to get file type category
  static getFileTypeCategory(filePath: string): string {
    const mimeType = this.getMimeType(filePath);

    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.startsWith("video/")) return "video";
    if (mimeType.startsWith("audio/")) return "audio";
    if (mimeType.startsWith("text/")) return "text";
    if (mimeType.includes("pdf")) return "document";
    if (
      mimeType.includes("word") ||
      mimeType.includes("excel") ||
      mimeType.includes("powerpoint")
    )
      return "document";
    if (
      mimeType.includes("zip") ||
      mimeType.includes("rar") ||
      mimeType.includes("tar")
    )
      return "archive";
    if (mimeType.startsWith("font/")) return "font";

    return "other";
  }

  static isValidFileType(filePath: string, allowedTypes: string[]): boolean {
    const mimeType = this.getMimeType(filePath);
    return allowedTypes.includes(mimeType);
  }

  static getExtensionFromMimeType(mimeType: string): string {
    const mimeToExt: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/gif": ".gif",
      "image/webp": ".webp",
      "application/pdf": ".pdf",
      "text/plain": ".txt",
      "application/json": ".json",
      "audio/mpeg": ".mp3",
      "video/mp4": ".mp4",
    };

    return mimeToExt[mimeType] || ".bin";
  }
}

export default PinataService;
