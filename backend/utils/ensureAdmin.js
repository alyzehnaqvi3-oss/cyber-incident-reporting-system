import bcrypt from "bcryptjs";
import User from "../models/User.js";

// creates the first admin account from .env if there is no admin yet
export async function ensureAdmin() {
  if (await User.exists({ role: "admin" })) return;
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn("No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run: npm run create-admin");
    return;
  }
  await User.create({
    name: ADMIN_NAME || "System Administrator",
    email: ADMIN_EMAIL.toLowerCase(),
    password: await bcrypt.hash(ADMIN_PASSWORD, 12),
    role: "admin"
  });
  console.log(`Default administrator created (${ADMIN_EMAIL.toLowerCase()}). Credentials are in backend/.env`);
}
