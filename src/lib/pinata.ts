import { GetCIDResponse, PinataSDK } from "pinata";
import fs from "fs";
import path from "path";
import { generateRequestId } from "../helper/generateRequestId";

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
  static async createGroup(name: string) {
    try {
      const group = await pinata.groups.public.create({ name });
      console.log(`Group created: ${group.id}`);
      return group;
    } catch (error) {
      console.error("Error creating group:", error);
      throw error;
    }
  }
  static async uploadToGroup(file: File, groupId: string) {
    try {
      const upload = await pinata.upload.public.file(file).group(groupId);
      console.log(`File uploaded to group ${groupId}`);
      return upload;
    } catch (error) {
      console.error("Error uploading file to group:", error);
      throw error;
    }
  }
  static async addFilesToGroup(groupId: string, fileIds: string[]) {
    try {
      const res = await pinata.groups.public.addFiles({
        groupId,
        files: fileIds,
      });
      console.log(`Added ${fileIds.length} files to group ${groupId}`);
      return res;
    } catch (error) {
      console.error("Error adding files to group:", error);
      throw error;
    }
  }
  static async removeFilesFromGroup(groupId: string, fileIds: string[]) {
    try {
      const res = await pinata.groups.public.removeFiles({
        groupId,
        files: fileIds,
      });
      console.log(`Removed ${fileIds.length} files from group ${groupId}`);
      return res;
    } catch (error) {
      console.error("Error removing files from group:", error);
      throw error;
    }
  }
  static async getGroup(groupId: string) {
    try {
      const group = await pinata.groups.public.get({ groupId });
      console.log(`Fetched group ${groupId}`);
      return group;
    } catch (error) {
      console.error("Error fetching group:", error);
      throw error;
    }
  }
  static async listGroups(name?: string, limit?: number) {
    try {
      let list = pinata.groups.public.list();
      if (name) list = list.name(name);
      if (limit) list = list.limit(limit);

      const groups = await list;
      console.log(`Retrieved ${groups.groups?.length || 0} group(s)`);
      return groups;
    } catch (error) {
      console.error("Error listing groups:", error);
      throw error;
    }
  }
  static async deleteGroup(groupId: string) {
    try {
      const res = await pinata.groups.public.delete({ groupId });
      console.log(`Deleted group ${groupId}`);
      return res;
    } catch (error) {
      console.error("Error deleting group:", error);
      throw error;
    }
  }
  static async deleteFiles(fileIds: string[]) {
    try {
      if (!fileIds || fileIds.length === 0) {
        throw new Error("No file IDs provided for deletion");
      }

      const result = await pinata.files.public.delete(fileIds);
      console.log(`Deleted ${fileIds.length} file(s)`);
      return result;
    } catch (error) {
      console.error("Error deleting files:", error);
      throw error;
    }
  }
  static async listFiles(name?: string, limit?: number) {
    try {
      const files: any[] = [];
      let list = pinata.files.public.list();
      if (name) list = list.name(name);
      if (limit) list = list.limit(limit);

      for await (const file of list) {
        files.push(file);
      }

      console.log(`Found ${files.length} file(s)`);
      return files;
    } catch (error) {
      console.error("Error listing files:", error);
      throw error;
    }
  }
  static async deleteAllFiles() {
    try {
      const files: string[] = [];

      for await (const item of pinata.files.public.list()) {
        files.push(item.id);
      }

      if (files.length === 0) {
        console.log("ℹ️ No files found to delete.");
        return;
      }

      const res = await pinata.files.public.delete(files);
      console.log(`Deleted all (${files.length}) files`);
      return res;
    } catch (error) {
      console.error("Error deleting all files:", error);
      throw error;
    }
  }
  static async uploadJson(data: object): Promise<PinataUploadResult> {
    try {
      const upload = await pinata.upload.public.json(data);
      return upload;
    } catch (error) {
      console.error("Error uploading file:", error);

      throw error;
    }
  }
  static async uploadFile(
    filePath: string
  ): Promise<{ upload: PinataUploadResult; url: string }> {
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

      const url = await this.getPublicUrl(upload.cid);

      console.log(`Uploaded: ${url}`);
      fs.unlinkSync(filePath);

      return { upload, url };
    } catch (error) {
      console.error("Error uploading file:", error);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw error;
    }
  }
  private static async ensureGroupExists(groupName: string): Promise<string> {
    try {
      const groups = [];
      for await (const g of pinata.groups.public.list().name(groupName)) {
        groups.push(g);
      }

      if (groups.length > 0) {
        return groups[0].id;
      }

      const newGroup = await pinata.groups.public.create({ name: groupName });
      return newGroup.id;
    } catch (error: any) {
      if (error.statusCode === 409) {
        const existing = [];
        for await (const g of pinata.groups.public.list().name(groupName)) {
          existing.push(g);
        }
        if (existing.length > 0) return existing[0].id;
      }
      throw error;
    }
  }
  static async getUrl(ipfsHash: string): Promise<GetCIDResponse> {
    try {
      const file = await pinata.gateways.public.get(ipfsHash);
      console.log({ file: file.data, content: file.contentType });
      return file;
    } catch (error) {
      console.error("Error unpinning:", error);
      throw new Error("Failed to unpin from Pinata. Check SDK documentation.");
    }
  }
  static async getPublicUrl(cid: string): Promise<string> {
    try {
      const url = await pinata.gateways.public.convert(cid);
      return url;
    } catch (error) {
      console.error("Error generating public URL:", error);
      throw new Error("Failed to convert CID to gateway URL.");
    }
  }

  static async uploadMultipleFiles(
    filePaths: string[],
    userId?: string
  ): Promise<{ cid: string; url: string; groupId?: string }[]> {
    const results: { cid: string; url: string; groupId?: string }[] = [];

    let groupId: string | undefined;
    if (userId)
      groupId = await this.ensureGroupExists(`user-${userId}-uploads`);

    for (const filePath of filePaths) {
      if (!fs.existsSync(filePath)) continue;

      const buffer = fs.readFileSync(filePath);
      const fileName = path.basename(filePath);
      const mimeType = this.getMimeType(filePath);

      const file = new File([buffer], fileName, { type: mimeType });

      const upload = groupId
        ? await pinata.upload.public.file(file).group(groupId)
        : await pinata.upload.public.file(file);

      const url = await pinata.gateways.public.convert(upload.cid);
      results.push({ cid: upload.cid, url, groupId });

      fs.unlinkSync(filePath);
    }

    console.log(
      `✅ Uploaded ${results.length} file(s)${
        userId ? ` to group "${userId}"` : ""
      }`
    );
    return results;
  }

  static async remove(ipfsHash: string): Promise<void> {
    try {
      console.warn("Remove method needs implementation based on current SDK");
      console.log(`Would unpin: ${ipfsHash}`);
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
  static async uploadAndMap(
    filePaths: string[],
    userId?: string
  ): Promise<Record<string, { url: string; cid: string }>> {
    if (!filePaths.length) return {};

    const uploads = await this.uploadMultipleFiles(filePaths, userId);
    return uploads.reduce((acc, item, index) => {
      acc[filePaths[index]] = { url: item.url, cid: item.cid };
      return acc;
    }, {} as Record<string, { url: string; cid: string }>);
  }
}

export default PinataService;
