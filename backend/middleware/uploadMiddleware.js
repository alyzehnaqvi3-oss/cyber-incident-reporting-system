import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_FILES, MAX_UPLOAD_SIZE } from "../config/constants.js";

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 8);
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`);
  }
});

export const evidenceUpload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE, files: MAX_UPLOAD_FILES },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_UPLOAD_TYPES.includes(file.mimetype)) return cb(null, true);
    const err = new Error("Only images (PNG, JPG, WEBP, GIF), PDF and TXT files are allowed as evidence.");
    err.status = 400;
    cb(err);
  }
}).array("evidence", MAX_UPLOAD_FILES);

export const removeFiles = files =>
  (files || []).forEach(f => fs.promises.unlink(path.join(UPLOAD_DIR, f.fileName || f.filename)).catch(() => {}));
