"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const UPLOAD_DIR = "uploads/";
if (!fs_1.default.existsSync(UPLOAD_DIR)) {
    fs_1.default.mkdirSync(UPLOAD_DIR);
}
class MulterService {
    static uploadSingle(fieldName) {
        return (0, multer_1.default)({
            storage: this.storage,
            fileFilter: this.fileFilter,
        }).single(fieldName);
    }
    static uploadMultiple(fieldName, maxCount) {
        return (0, multer_1.default)({ storage: this.storage, fileFilter: this.fileFilter }).array(fieldName, maxCount);
    }
    static uploadFields(fields) {
        return (0, multer_1.default)({
            storage: this.storage,
            fileFilter: this.fileFilter,
        }).fields(fields);
    }
    static uploadProductFiles() {
        return (0, multer_1.default)({
            storage: this.storage,
            fileFilter: this.fileFilter,
        }).fields([
            { name: "coverImage", maxCount: 1 },
            { name: "imageUrl" },
            { name: "pages" },
            { name: "profile", maxCount: 5 },
        ]);
    }
}
MulterService.storage = multer_1.default.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
        cb(null, file.fieldname + "-" + Date.now() + path_1.default.extname(file.originalname));
    },
});
MulterService.fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp",
        "application/pdf",
    ];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new Error("Invalid file type. Only JPEG, PNG, JPG, WEBP, and PDF are allowed."));
    }
};
exports.default = MulterService;
