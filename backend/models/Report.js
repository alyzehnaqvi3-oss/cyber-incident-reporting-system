import crypto from "crypto";
import mongoose from "mongoose";
import { CATEGORIES, SEVERITIES, STATUSES } from "../config/constants.js";

const activitySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["status", "comment"], default: "status" },
    status: { type: String, default: "" },
    remark: { type: String, trim: true, maxlength: 1000, default: "" },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    byName: { type: String, default: "" },
    byRole: { type: String, enum: ["user", "admin", "system"], default: "system" },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true }
  },
  { _id: true, timestamps: { createdAt: true, updatedAt: false } }
);

const reportSchema = new mongoose.Schema(
  {
    trackingId: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    severity: { type: String, enum: SEVERITIES, default: "Medium", index: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    incidentDate: { type: Date, required: true },
    incidentPlatform: { type: String, trim: true, maxlength: 120, default: "" },
    financialLoss: { type: Number, min: 0, default: 0 },
    suspectInfo: { type: String, trim: true, maxlength: 1000, default: "" },
    evidenceDescription: { type: String, trim: true, maxlength: 1000, default: "" },
    attachments: [attachmentSchema],
    status: { type: String, enum: STATUSES, default: "Submitted", index: true },
    adminRemarks: { type: String, trim: true, maxlength: 1000, default: "" },
    resolvedAt: { type: Date },
    activity: [activitySchema]
  },
  { timestamps: true }
);

reportSchema.index({ title: "text", description: "text" });

reportSchema.pre("save", function (next) {
  if (this.isNew && !this.trackingId) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset()); // local date instead of UTC
    const stamp = now.toISOString().slice(0, 10).replaceAll("-", "");
    this.trackingId = `CIR-${stamp}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  }
  if (this.isNew && this.activity.length === 0) {
    this.activity.push({ type: "status", status: "Submitted", remark: "Report submitted successfully and queued for review.", byRole: "system" });
  }
  next();
});

export default mongoose.model("Report", reportSchema);
