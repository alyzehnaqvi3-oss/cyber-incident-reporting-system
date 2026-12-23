import fs from "fs";
import path from "path";
import Report from "../models/Report.js";
import { STATUSES } from "../config/constants.js";
import { removeFiles, UPLOAD_DIR } from "../middleware/uploadMiddleware.js";
import { notifyAdmins, notifyUser } from "../utils/notify.js";
import { escapeRegex } from "../utils/helpers.js";

const isAdmin = req => req.user.role === "admin";

// admin can open any report, a normal user only his own
const findAccessibleReport = (req, id) => {
  const query = isAdmin(req) ? { _id: id } : { _id: id, user: req.user._id };
  return Report.findOne(query).populate("user", "name email phone city");
};

// POST /api/reports
export const createReport = async (req, res, next) => {
  try {
    const {
      title, category, severity, description, incidentDate,
      incidentPlatform, financialLoss, suspectInfo, evidenceDescription
    } = req.body;

    const attachments = (req.files || []).map(file => ({
      originalName: file.originalname.slice(0, 200),
      fileName: file.filename,
      mimeType: file.mimetype,
      size: file.size
    }));

    const report = await Report.create({
      user: req.user._id,
      title,
      category,
      severity: severity || "Medium",
      description,
      incidentDate,
      incidentPlatform,
      financialLoss: Number(financialLoss) || 0,
      suspectInfo,
      evidenceDescription,
      attachments
    });

    await notifyAdmins({
      title: `New ${report.severity.toLowerCase()} severity report`,
      message: `${req.user.name} submitted "${report.title}" (${report.trackingId}).`,
      type: "new-report",
      report: report._id
    });

    res.status(201).json({ report });
  } catch (err) {
    removeFiles(req.files);
    next(err);
  }
};

// GET /api/reports/mine
export const getMyReports = async (req, res, next) => {
  try {
    const { status = "", search = "" } = req.query;
    const query = { user: req.user._id };

    if (STATUSES.includes(status)) query.status = status;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      query.$or = [{ trackingId: rx }, { title: rx }, { category: rx }];
    }

    const reports = await Report.find(query).sort({ createdAt: -1 }).select("-activity -description");
    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/summary
export const getMySummary = async (req, res, next) => {
  try {
    const rows = await Report.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    const byStatus = {};
    STATUSES.forEach(s => { byStatus[s] = rows.find(r => r._id === s)?.count || 0; });
    const total = rows.reduce((sum, r) => sum + r.count, 0);

    res.json({ summary: { total, byStatus } });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/track/:trackingId
export const trackReport = async (req, res, next) => {
  try {
    const trackingId = String(req.params.trackingId).trim().toUpperCase();
    const query = isAdmin(req) ? { trackingId } : { trackingId, user: req.user._id };

    const report = await Report.findOne(query)
      .select("trackingId title category severity status createdAt updatedAt activity");

    if (!report) {
      return res.status(404).json({ message: "No report with this tracking ID was found in your account." });
    }
    res.json({ report });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/:id
export const getReport = async (req, res, next) => {
  try {
    const report = await findAccessibleReport(req, req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });
    res.json({ report });
  } catch (err) {
    next(err);
  }
};

// POST /api/reports/:id/comments
export const addComment = async (req, res, next) => {
  try {
    const report = await findAccessibleReport(req, req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });

    report.activity.push({
      type: "comment",
      status: report.status,
      remark: req.body.message,
      by: req.user._id,
      byName: req.user.name,
      byRole: req.user.role
    });
    await report.save();

    if (isAdmin(req)) {
      await notifyUser(report.user._id, {
        title: `New message on ${report.trackingId}`,
        message: req.body.message,
        type: "comment",
        report: report._id
      });
    } else {
      await notifyAdmins({
        title: `User follow-up on ${report.trackingId}`,
        message: `${req.user.name}: ${req.body.message}`,
        type: "comment",
        report: report._id
      });
    }

    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/:id/attachments/:attachmentId
export const downloadAttachment = async (req, res, next) => {
  try {
    const report = await findAccessibleReport(req, req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });

    const file = report.attachments.id(req.params.attachmentId);
    if (!file) return res.status(404).json({ message: "Attachment not found." });

    const filePath = path.join(UPLOAD_DIR, path.basename(file.fileName));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Attachment file is missing on the server." });
    }

    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(file.originalName)}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    next(err);
  }
};
