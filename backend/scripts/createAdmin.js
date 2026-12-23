import dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcryptjs";
import { connectDB, disconnectDB } from "../config/db.js";
import User from "../models/User.js";

// creates the admin from .env (or resets the password if that email already exists)
async function main() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.");
  await connectDB();
  const email = ADMIN_EMAIL.toLowerCase();
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const existing = await User.findOne({ email });
  if (existing) {
    Object.assign(existing, { name: ADMIN_NAME || existing.name, role: "admin", password, isActive: true });
    await existing.save();
    console.log("Existing account promoted/reset as administrator.");
  } else {
    await User.create({ name: ADMIN_NAME || "System Administrator", email, password, role: "admin" });
    console.log("Administrator created.");
  }
  console.log(`Admin email: ${email}`);
  await disconnectDB();
}

main().catch(async err => {
  console.error(err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
