import Notification from "../models/Notification.js";
import User from "../models/User.js";

export async function notifyUser(userId, { title, message = "", type = "system", report }) {
  try {
    await Notification.create({ user: userId, title, message: message.slice(0, 500), type, report });
  } catch (err) {
    console.error("Notification failed:", err.message);
  }
}

export async function notifyAdmins(payload, exceptId) {
  try {
    const admins = await User.find({ role: "admin", isActive: true, _id: { $ne: exceptId } }).select("_id");
    await Promise.all(admins.map(a => notifyUser(a._id, payload)));
  } catch (err) {
    console.error("Admin notification failed:", err.message);
  }
}
