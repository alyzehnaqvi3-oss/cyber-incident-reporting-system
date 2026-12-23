import { Router } from "express";
import { body } from "express-validator";
import {
  getStats, getReports, updateReportStatus, deleteReport, getUsers, updateUser
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/errorMiddleware.js";
import { SEVERITIES, STATUSES } from "../config/constants.js";

const router = Router();

// every route in this file is for admins only
router.use(protect, adminOnly);

router.get("/stats", getStats);
router.get("/reports", getReports);

router.patch(
  "/reports/:id/status",
  [
    body("status").isIn(STATUSES).withMessage("Select a valid status."),
    body("severity").optional().isIn(SEVERITIES).withMessage("Select a valid severity."),
    body("remark").optional().trim().isLength({ max: 1000 }).withMessage("Remark must be 1000 characters or less.")
  ],
  validate,
  updateReportStatus
);

router.delete("/reports/:id", deleteReport);

router.get("/users", getUsers);
router.patch(
  "/users/:id",
  [
    body("role").optional().isIn(["user", "admin"]).withMessage("Invalid role."),
    body("isActive").optional().isBoolean().withMessage("Invalid account state.")
  ],
  validate,
  updateUser
);

export default router;
