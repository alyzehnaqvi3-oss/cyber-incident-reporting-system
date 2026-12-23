import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { connectDB, disconnectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { ensureAdmin } from "./utils/ensureAdmin.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy backend/.env.example to backend/.env and set it.");
  process.exit(1);
}

const app = express();
const clientOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(s => s.trim());

app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 600, standardHeaders: true, legacyHeaders: false }));

app.get("/api/health", (_req, res) => res.json({ success: true, message: "Cyber Incident Reporting API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", notFound);

// in production serve the react build from the same server
const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "frontend", "dist");
if (fs.existsSync(path.join(distDir, "index.html"))) {
  app.use(express.static(distDir));
  app.get("*", (_req, res) => res.sendFile(path.join(distDir, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

connectDB()
  .then(ensureAdmin)
  .then(() => {
    const server = app.listen(PORT, () => console.log(`API server running at http://localhost:${PORT}`));
    const shutdown = async () => {
      server.close();
      await disconnectDB().catch(() => {});
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  })
  .catch(err => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
