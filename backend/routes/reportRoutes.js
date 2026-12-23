import { Router } from "express";
import { body, validationResult } from "express-validator";
import {
  createReport, getMyReports, getMySummary, trackReport, getReport, addComment, downloadAttachment
} from "../controllers/reportController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/errorMiddleware.js";
import { evidenceUpload, removeFiles } from "../middleware/uploadMiddleware.js";
import { CATEGORIES, SEVERITIES } from "../config/constants.js";

const router = Router();
router.use(protect);

// multer has to run first, otherwise the form fields are not in req.body yet
const handleUpload = (req, res, next) => {
  evidenceUpload(req, res, err => (err ? next(err) : next()));
};

// same as validate() but also deletes the uploaded files when the form is invalid
const validateReport = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  removeFiles(req.files);
  res.status(400).json({ message: errors.array()[0].msg });
};

const reportRules = [
  body("title").trim().isLength({ min: 5, max: 120 }).withMessage("Title must contain 5 to 120 characters."),
  body("category").isIn(CATEGORIES).withMessage("Select a valid incident category."),
  body("severity").optional().isIn(SEVERITIES).withMessage("Select a valid severity level."),
  body("description").trim().isLength({ min: 30, max: 5000 }).withMessage("Description must contain at least 30 characters."),
  body("incidentDate")
    .isISO8601().withMessage("Select a valid incident date.")
    .custom(value => new Date(value) <= new Date(Date.now() + 86400000)).withMessage("Incident date cannot be in the future."),
  body("incidentPlatform").optional().trim().isLength({ max: 120 }),
  body("financialLoss").optional({ values: "falsy" }).isFloat({ min: 0, max: 1e12 }).withMessage("Financial loss must be a positive number."),
  body("suspectInfo").optional().trim().isLength({ max: 1000 }),
  body("evidenceDescription").optional().trim().isLength({ max: 1000 })
];

router.post("/", handleUpload, reportRules, validateReport, createReport);
router.get("/mine", getMyReports);
router.get("/summary", getMySummary);
router.get("/track/:trackingId", trackReport);
router.get("/:id", getReport);
router.post(
  "/:id/comments",
  [body("message").trim().isLength({ min: 2, max: 1000 }).withMessage("Message must contain 2 to 1000 characters.")],
  validate,
  addComment
);
router.get("/:id/attachments/:attachmentId", downloadAttachment);

export default router;
