import { Router } from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import { register, login, getMe, updateProfile, changePassword } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/errorMiddleware.js";

const router = Router();

// limit login / register attempts to slow down brute force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: "Too many attempts. Please wait a few minutes and try again." }
});

const passwordRules = body("password")
  .isLength({ min: 8, max: 128 }).withMessage("Password must be at least 8 characters.")
  .matches(/[A-Za-z]/).withMessage("Password must contain at least one letter.")
  .matches(/\d/).withMessage("Password must contain at least one number.");

const emailRule = body("email")
  .trim()
  .isEmail().withMessage("Enter a valid email address.")
  .normalizeEmail({ gmail_remove_dots: false });

router.post(
  "/register",
  authLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must contain 2 to 80 characters."),
    emailRule,
    passwordRules,
    body("phone").optional({ values: "falsy" }).trim().isLength({ max: 25 }).withMessage("Phone number is too long.")
  ],
  validate,
  register
);

router.post(
  "/login",
  authLimiter,
  [emailRule, body("password").notEmpty().withMessage("Password is required.")],
  validate,
  login
);

router.get("/me", protect, getMe);

router.put(
  "/profile",
  protect,
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must contain 2 to 80 characters."),
    body("phone").optional().trim().isLength({ max: 25 }).withMessage("Phone number is too long."),
    body("city").optional().trim().isLength({ max: 60 }).withMessage("City is too long.")
  ],
  validate,
  updateProfile
);

router.put(
  "/password",
  protect,
  [body("currentPassword").notEmpty().withMessage("Enter your current password."), passwordRules],
  validate,
  changePassword
);

export default router;
