import multer from "multer";
import { validationResult } from "express-validator";

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  next();
};

export const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: "Each evidence file must be 5 MB or smaller.",
      LIMIT_FILE_COUNT: "You can upload up to 5 evidence files.",
      LIMIT_UNEXPECTED_FILE: "Unexpected file field."
    };
    return res.status(400).json({ message: messages[err.code] || err.message });
  }
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid record identifier." });
  if (err.code === 11000) return res.status(409).json({ message: "A record with this value already exists." });
  const status = err.status || (err.name === "ValidationError" ? 400 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? "Internal server error." : err.message });
};
