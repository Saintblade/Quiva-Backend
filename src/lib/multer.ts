import multer from "multer";
import path from "path";
import fs from "fs";

const UPLOAD_DIR = "uploads/";
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR);
}

class MulterService {
  private static storage = multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      cb(
        null,
        file.fieldname + "-" + Date.now() + path.extname(file.originalname)
      );
    },
  });

  private static fileFilter = (
    req: any,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback
  ) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/webp",
      "application/pdf",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only JPEG, PNG, JPG, WEBP, and PDF are allowed."
        )
      );
    }
  };

  public static uploadSingle(fieldName: string) {
    return multer({
      storage: this.storage,
      fileFilter: this.fileFilter,
    }).single(fieldName);
  }

  public static uploadMultiple(fieldName: string, maxCount: number) {
    return multer({ storage: this.storage, fileFilter: this.fileFilter }).array(
      fieldName,
      maxCount
    );
  }

  public static uploadFields(fields: { name: string; maxCount?: number }[]) {
    return multer({
      storage: this.storage,
      fileFilter: this.fileFilter,
    }).fields(fields);
  }

  public static uploadProductFiles() {
    return multer({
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

export default MulterService;
