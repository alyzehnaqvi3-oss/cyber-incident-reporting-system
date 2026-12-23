import dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcryptjs";
import { connectDB, disconnectDB } from "../config/db.js";
import User from "../models/User.js";
import Report from "../models/Report.js";
import { ensureAdmin } from "../utils/ensureAdmin.js";

// Adds some demo users and reports so the dashboard and charts are not empty.
// Running it again will not create duplicates. Password for demo users = DEMO_USER_PASSWORD in .env
const demoUsers = [
  { name: "Ayesha Khan", email: "ayesha.demo@cyberreport.local", city: "Lahore" },
  { name: "Bilal Ahmed", email: "bilal.demo@cyberreport.local", city: "Karachi" },
  { name: "Sara Malik", email: "sara.demo@cyberreport.local", city: "Islamabad" }
];

const samples = [
  ["Fake bank SMS asking to verify account", "Phishing", "High", "SMS", "In Progress", 0],
  ["Instagram account taken over and used for scams", "Account Hacking", "Critical", "Instagram", "Under Review", 0],
  ["Online seller took advance payment and disappeared", "Online Financial Fraud", "High", "Facebook Marketplace", "Resolved", 45000],
  ["CNIC copy misused to register a SIM card", "Identity Theft", "Critical", "Mobile network", "In Progress", 0],
  ["Repeated threatening messages from unknown number", "Cyber Harassment", "High", "WhatsApp", "Submitted", 0],
  ["Ransomware note appeared on office computer", "Malware / Ransomware", "Critical", "Windows PC", "Under Review", 150000],
  ["Email from fake courier with malicious link", "Phishing", "Medium", "Email", "Resolved", 0],
  ["Customer data of small shop leaked online", "Data Breach", "High", "Website", "Submitted", 0],
  ["Fake giveaway page impersonating a brand", "Social Media Fraud", "Low", "Facebook", "Rejected", 0],
  ["Unauthorized online purchase from debit card", "Online Financial Fraud", "Critical", "E-commerce site", "Resolved", 23500],
  ["Fake job offer asking for registration fee", "Online Financial Fraud", "Medium", "LinkedIn", "Under Review", 5000],
  ["Suspicious login alerts on email account", "Account Hacking", "Medium", "Gmail", "Submitted", 0]
];

const description = (title, platform) =>
  `${title}. The incident took place on ${platform}. I noticed unusual activity and have kept screenshots of the messages and transaction alerts. ` +
  `I have not shared any further information with the other party and would like the case to be reviewed.`;

async function main() {
  const password = process.env.DEMO_USER_PASSWORD;
  if (!password) throw new Error("Set DEMO_USER_PASSWORD in backend/.env before seeding.");
  await connectDB();
  await ensureAdmin();
  const admin = await User.findOne({ role: "admin" });
  const hash = await bcrypt.hash(password, 12);

  const users = [];
  for (const u of demoUsers) {
    let user = await User.findOne({ email: u.email });
    if (!user) user = await User.create({ ...u, password: hash, phone: "+92 300 0000000" });
    users.push(user);
  }

  if (await Report.exists({ user: { $in: users.map(u => u._id) } })) {
    console.log("Demo reports already exist. Nothing to add.");
    return disconnectDB();
  }

  for (let i = 0; i < samples.length; i++) {
    const [title, category, severity, platform, status, loss] = samples[i];
    const created = new Date();
    created.setDate(created.getDate() - (i * 13 + 2));
    const report = new Report({
      user: users[i % users.length]._id,
      title, category, severity, status,
      description: description(title, platform),
      incidentDate: new Date(created.getTime() - 86400000 * 2),
      incidentPlatform: platform,
      financialLoss: loss,
      evidenceDescription: "Screenshots of messages and transaction alerts are available.",
      createdAt: created,
      updatedAt: created
    });
    report.activity.push({ type: "status", status: "Submitted", remark: "Report submitted successfully and queued for review.", byRole: "system", createdAt: created });
    const flow = ["Under Review", "In Progress", status];
    const steps = status === "Submitted" ? [] : status === "Under Review" ? ["Under Review"] : status === "Rejected" ? ["Under Review", "Rejected"] : [...new Set(flow)];
    steps.forEach((s, idx) => {
      report.activity.push({
        type: "status", status: s, byRole: "admin", by: admin._id, byName: admin.name,
        remark: s === "Resolved" ? "Case closed. Relevant platform and bank were informed." : s === "Rejected" ? "Insufficient information to proceed." : `Report moved to ${s}.`,
        createdAt: new Date(created.getTime() + (idx + 1) * 86400000)
      });
    });
    if (status === "Resolved") report.resolvedAt = new Date(created.getTime() + 4 * 86400000);
    report.adminRemarks = report.activity.at(-1).byRole === "admin" ? report.activity.at(-1).remark : "";
    await report.save({ timestamps: false });
  }
  console.log(`Seeded ${demoUsers.length} demo users and ${samples.length} demo reports.`);
  await disconnectDB();
}

main().catch(async err => {
  console.error(err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
