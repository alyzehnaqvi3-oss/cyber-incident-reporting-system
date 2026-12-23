import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, maxlength: 140 },
    message: { type: String, default: "", maxlength: 500 },
    type: { type: String, enum: ["status", "comment", "new-report", "system"], default: "system" },
    report: { type: mongoose.Schema.Types.ObjectId, ref: "Report" },
    read: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
