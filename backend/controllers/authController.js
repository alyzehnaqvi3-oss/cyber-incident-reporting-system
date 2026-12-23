import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Report from "../models/Report.js";
import { createToken } from "../utils/token.js";

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone = "" } = req.body;

    const exists = await User.exists({ email });
    if (exists) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, phone, password: hashed, role: "user", lastLogin: new Date() });

    res.status(201).json({ token: createToken(user._id), user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+password");
    const match = user && (await bcrypt.compare(req.body.password, user.password));

    if (!match) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: "Your account has been deactivated. Contact the administrator." });
    }

    user.lastLogin = new Date();
    await user.save();

    res.json({ token: createToken(user._id), user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const reportCount = await Report.countDocuments({ user: req.user._id });
    res.json({ user: { ...req.user.toSafeJSON(), reportCount } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/profile
export const updateProfile = async (req, res, next) => {
  try {
    req.user.name = req.body.name;
    if (req.body.phone !== undefined) req.user.phone = req.body.phone;
    if (req.body.city !== undefined) req.user.city = req.body.city;
    await req.user.save();

    res.json({ user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/password
export const changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("+password");
    const correct = await bcrypt.compare(req.body.currentPassword, user.password);

    if (!correct) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(req.body.password, 12);
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    next(err);
  }
};
