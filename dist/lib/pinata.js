"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pinata_1 = require("pinata");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const pinata = new pinata_1.PinataSDK({
    pinataJwt: process.env.PINATA_JWT,
    pinataGateway: process.env.PINATA_GATEWAY_URL,
});
class PinataService {
    static createGroup(name) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const group = yield pinata.groups.public.create({ name });
                console.log(`Group created: ${group.id}`);
                return group;
            }
            catch (error) {
                console.error("Error creating group:", error);
                throw error;
            }
        });
    }
    static uploadToGroup(file, groupId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const upload = yield pinata.upload.public.file(file).group(groupId);
                console.log(`File uploaded to group ${groupId}`);
                return upload;
            }
            catch (error) {
                console.error("Error uploading file to group:", error);
                throw error;
            }
        });
    }
    static addFilesToGroup(groupId, fileIds) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield pinata.groups.public.addFiles({
                    groupId,
                    files: fileIds,
                });
                console.log(`Added ${fileIds.length} files to group ${groupId}`);
                return res;
            }
            catch (error) {
                console.error("Error adding files to group:", error);
                throw error;
            }
        });
    }
    static removeFilesFromGroup(groupId, fileIds) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield pinata.groups.public.removeFiles({
                    groupId,
                    files: fileIds,
                });
                console.log(`Removed ${fileIds.length} files from group ${groupId}`);
                return res;
            }
            catch (error) {
                console.error("Error removing files from group:", error);
                throw error;
            }
        });
    }
    static getGroup(groupId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const group = yield pinata.groups.public.get({ groupId });
                console.log(`Fetched group ${groupId}`);
                return group;
            }
            catch (error) {
                console.error("Error fetching group:", error);
                throw error;
            }
        });
    }
    static listGroups(name, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                let list = pinata.groups.public.list();
                if (name)
                    list = list.name(name);
                if (limit)
                    list = list.limit(limit);
                const groups = yield list;
                console.log(`Retrieved ${((_a = groups.groups) === null || _a === void 0 ? void 0 : _a.length) || 0} group(s)`);
                return groups;
            }
            catch (error) {
                console.error("Error listing groups:", error);
                throw error;
            }
        });
    }
    static deleteGroup(groupId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield pinata.groups.public.delete({ groupId });
                console.log(`Deleted group ${groupId}`);
                return res;
            }
            catch (error) {
                console.error("Error deleting group:", error);
                throw error;
            }
        });
    }
    static deleteFiles(fileIds) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!fileIds || fileIds.length === 0) {
                    throw new Error("No file IDs provided for deletion");
                }
                const result = yield pinata.files.public.delete(fileIds);
                console.log(`Deleted ${fileIds.length} file(s)`);
                return result;
            }
            catch (error) {
                console.error("Error deleting files:", error);
                throw error;
            }
        });
    }
    static listFiles(name, limit) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, e_1, _b, _c;
            try {
                const files = [];
                let list = pinata.files.public.list();
                if (name)
                    list = list.name(name);
                if (limit)
                    list = list.limit(limit);
                try {
                    for (var _d = true, list_1 = __asyncValues(list), list_1_1; list_1_1 = yield list_1.next(), _a = list_1_1.done, !_a; _d = true) {
                        _c = list_1_1.value;
                        _d = false;
                        const file = _c;
                        files.push(file);
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (!_d && !_a && (_b = list_1.return)) yield _b.call(list_1);
                    }
                    finally { if (e_1) throw e_1.error; }
                }
                console.log(`Found ${files.length} file(s)`);
                return files;
            }
            catch (error) {
                console.error("Error listing files:", error);
                throw error;
            }
        });
    }
    static deleteAllFiles() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, e_2, _b, _c;
            try {
                const files = [];
                try {
                    for (var _d = true, _e = __asyncValues(pinata.files.public.list()), _f; _f = yield _e.next(), _a = _f.done, !_a; _d = true) {
                        _c = _f.value;
                        _d = false;
                        const item = _c;
                        files.push(item.id);
                    }
                }
                catch (e_2_1) { e_2 = { error: e_2_1 }; }
                finally {
                    try {
                        if (!_d && !_a && (_b = _e.return)) yield _b.call(_e);
                    }
                    finally { if (e_2) throw e_2.error; }
                }
                if (files.length === 0) {
                    console.log("ℹ️ No files found to delete.");
                    return;
                }
                const res = yield pinata.files.public.delete(files);
                console.log(`Deleted all (${files.length}) files`);
                return res;
            }
            catch (error) {
                console.error("Error deleting all files:", error);
                throw error;
            }
        });
    }
    static uploadJson(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const upload = yield pinata.upload.public.json(data);
                return upload;
            }
            catch (error) {
                console.error("Error uploading file:", error);
                throw error;
            }
        });
    }
    static uploadFile(filePath) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!fs_1.default.existsSync(filePath)) {
                    throw new Error(`File not found: ${filePath}`);
                }
                const stats = fs_1.default.statSync(filePath);
                if (stats.size > 20 * 1024 * 1024) {
                    throw new Error("File exceeds 20MB limit");
                }
                const fileBuffer = fs_1.default.readFileSync(filePath);
                const fileName = path_1.default.basename(filePath);
                const mimeType = this.getMimeType(filePath);
                const file = new File([fileBuffer], fileName, { type: mimeType });
                const upload = yield pinata.upload.public.file(file);
                const url = yield this.getPublicUrl(upload.cid);
                console.log(`Uploaded: ${url}`);
                fs_1.default.unlinkSync(filePath);
                return { upload, url };
            }
            catch (error) {
                console.error("Error uploading file:", error);
                if (fs_1.default.existsSync(filePath)) {
                    fs_1.default.unlinkSync(filePath);
                }
                throw error;
            }
        });
    }
    static ensureGroupExists(groupName) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, e_3, _b, _c, _d, e_4, _e, _f;
            try {
                const groups = [];
                try {
                    for (var _g = true, _h = __asyncValues(pinata.groups.public.list().name(groupName)), _j; _j = yield _h.next(), _a = _j.done, !_a; _g = true) {
                        _c = _j.value;
                        _g = false;
                        const g = _c;
                        groups.push(g);
                    }
                }
                catch (e_3_1) { e_3 = { error: e_3_1 }; }
                finally {
                    try {
                        if (!_g && !_a && (_b = _h.return)) yield _b.call(_h);
                    }
                    finally { if (e_3) throw e_3.error; }
                }
                if (groups.length > 0) {
                    return groups[0].id;
                }
                const newGroup = yield pinata.groups.public.create({ name: groupName });
                return newGroup.id;
            }
            catch (error) {
                if (error.statusCode === 409) {
                    const existing = [];
                    try {
                        for (var _k = true, _l = __asyncValues(pinata.groups.public.list().name(groupName)), _m; _m = yield _l.next(), _d = _m.done, !_d; _k = true) {
                            _f = _m.value;
                            _k = false;
                            const g = _f;
                            existing.push(g);
                        }
                    }
                    catch (e_4_1) { e_4 = { error: e_4_1 }; }
                    finally {
                        try {
                            if (!_k && !_d && (_e = _l.return)) yield _e.call(_l);
                        }
                        finally { if (e_4) throw e_4.error; }
                    }
                    if (existing.length > 0)
                        return existing[0].id;
                }
                throw error;
            }
        });
    }
    static getUrl(ipfsHash) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const file = yield pinata.gateways.public.get(ipfsHash);
                console.log({ file: file.data, content: file.contentType });
                return file;
            }
            catch (error) {
                console.error("Error unpinning:", error);
                throw new Error("Failed to unpin from Pinata. Check SDK documentation.");
            }
        });
    }
    static getPublicUrl(cid) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const url = yield pinata.gateways.public.convert(cid);
                return url;
            }
            catch (error) {
                console.error("Error generating public URL:", error);
                throw new Error("Failed to convert CID to gateway URL.");
            }
        });
    }
    static uploadMultipleFiles(filePaths, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const results = [];
            let groupId;
            if (userId)
                groupId = yield this.ensureGroupExists(`user-${userId}-uploads`);
            for (const filePath of filePaths) {
                if (!fs_1.default.existsSync(filePath))
                    continue;
                const buffer = fs_1.default.readFileSync(filePath);
                const fileName = path_1.default.basename(filePath);
                const mimeType = this.getMimeType(filePath);
                const file = new File([buffer], fileName, { type: mimeType });
                const upload = groupId
                    ? yield pinata.upload.public.file(file).group(groupId)
                    : yield pinata.upload.public.file(file);
                const url = yield pinata.gateways.public.convert(upload.cid);
                results.push({ cid: upload.cid, url, groupId });
                fs_1.default.unlinkSync(filePath);
            }
            console.log(`✅ Uploaded ${results.length} file(s)${userId ? ` to group "${userId}"` : ""}`);
            return results;
        });
    }
    static remove(ipfsHash) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.warn("Remove method needs implementation based on current SDK");
                console.log(`Would unpin: ${ipfsHash}`);
            }
            catch (error) {
                console.error("Error unpinning:", error);
                throw new Error("Failed to unpin from Pinata. Check SDK documentation.");
            }
        });
    }
    static getMimeType(filePath) {
        const ext = path_1.default.extname(filePath).toLowerCase();
        const mimeTypes = {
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
            ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ".xls": "application/vnd.ms-excel",
            ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            ".ppt": "application/vnd.ms-powerpoint",
            ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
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
    static getFileTypeCategory(filePath) {
        const mimeType = this.getMimeType(filePath);
        if (mimeType.startsWith("image/"))
            return "image";
        if (mimeType.startsWith("video/"))
            return "video";
        if (mimeType.startsWith("audio/"))
            return "audio";
        if (mimeType.startsWith("text/"))
            return "text";
        if (mimeType.includes("pdf"))
            return "document";
        if (mimeType.includes("word") ||
            mimeType.includes("excel") ||
            mimeType.includes("powerpoint"))
            return "document";
        if (mimeType.includes("zip") ||
            mimeType.includes("rar") ||
            mimeType.includes("tar"))
            return "archive";
        if (mimeType.startsWith("font/"))
            return "font";
        return "other";
    }
    static isValidFileType(filePath, allowedTypes) {
        const mimeType = this.getMimeType(filePath);
        return allowedTypes.includes(mimeType);
    }
    static getExtensionFromMimeType(mimeType) {
        const mimeToExt = {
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
    static uploadAndMap(filePaths, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!filePaths.length)
                return {};
            const uploads = yield this.uploadMultipleFiles(filePaths, userId);
            return uploads.reduce((acc, item, index) => {
                acc[filePaths[index]] = { url: item.url, cid: item.cid };
                return acc;
            }, {});
        });
    }
}
exports.default = PinataService;
