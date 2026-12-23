import Report from "../models/Report.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { CATEGORIES, OPEN_STATUSES, SEVERITIES, STATUSES } from "../config/constants.js";
import { removeFiles } from "../middleware/uploadMiddleware.js";
import { sendStatusEmail } from "../utils/email.js";
import { notifyUser } from "../utils/notify.js";
import { countsByKey, escapeRegex } from "../utils/helpers.js";

// GET /api/admin/stats
export const getStats = async (req, res, next) => {
  try {
    // first day of the month, 5 months back (6 months including this one)
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 5, 1);
    startDate.setHours(0, 0, 0, 0);

    const [total, users, byStatus, byCategory, bySeverity, monthly, recent, loss, criticalOpen] = await Promise.all([
      Report.countDocuments(),
      User.countDocuments({ role: "user" }),
      Report.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Report.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Report.aggregate([{ $group: { _id: "$severity", count: { $sum: 1 } } }]),
      Report.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
            reports: { $sum: 1 },
            resolved: { $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] } }
          }
        }
      ]),
      Report.find().sort({ createdAt: -1 }).limit(6).select("-activity -description").populate("user", "name email"),
      Report.aggregate([{ $group: { _id: null, sum: { $sum: "$financialLoss" } } }]),
      Report.countDocuments({ severity: "Critical", status: { $in: OPEN_STATUSES } })
    ]);

    // build all 6 months so months with zero reports still show on the chart
    const trend = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(startDate);
      d.setMonth(startDate.getMonth() + i);
      const row = monthly.find(r => r._id.y === d.getFullYear() && r._id.m === d.getMonth() + 1);
      trend.push({
        month: d.toLocaleString("en-US", { month: "short" }),
        reports: row?.reports || 0,
        resolved: row?.resolved || 0
      });
    }

    const statusCounts = countsByKey(byStatus, STATUSES);
    const open = OPEN_STATUSES.reduce((sum, s) => sum + statusCounts[s], 0);

    res.json({
      stats: {
        total,
        users,
        open,
        criticalOpen,
        totalLoss: loss[0]?.sum || 0,
        byStatus: statusCounts,
        bySeverity: countsByKey(bySeverity, SEVERITIES),
        byCategory: byCategory.map(c => ({ name: c._id, value: c.count })),
        trend,
        recent
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/reports?search=&status=&category=&severity=&sort=&page=&limit=
export const getReports = async (req, res, next) => {
  try {
    const { search = "", status = "", category = "", severity = "", sort = "newest" } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const query = {};
    if (STATUSES.includes(status)) query.status = status;
    if (CATEGORIES.includes(category)) query.category = category;
    if (SEVERITIES.includes(severity)) query.severity = severity;

    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      const matchingUsers = await User.find({ $or: [{ name: rx }, { email: rx }] }).select("_id");
      query.$or = [
        { trackingId: rx },
        { title: rx },
        { incidentPlatform: rx },
        { user: { $in: matchingUsers.map(u => u._id) } }
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      updated: { updatedAt: -1 }
    };

    const [reports, total] = await Promise.all([
      Report.find(query)
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-activity -description")
        .populate("user", "name email"),
      Report.countDocuments(query)
    ]);

    res.json({
      reports,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) }
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/reports/:id/status
export const updateReportStatus = async (req, res, next) => {
  try {
    const { status, severity, remark = "" } = req.body;
    const report = await Report.findById(req.params.id).populate("user", "name email phone city");
    if (!report) return res.status(404).json({ message: "Report not found." });

    const changes = [];
    if (status !== report.status) changes.push(`status changed to ${status}`);
    if (severity && severity !== report.severity) changes.push(`severity set to ${severity}`);
    if (!changes.length && !remark) {
      return res.status(400).json({ message: "Nothing to update. Change the status, severity or add a remark." });
    }

    report.status = status;
    if (severity) report.severity = severity;
    if (remark) report.adminRemarks = remark;

    if (status === "Resolved" && !report.resolvedAt) report.resolvedAt = new Date();
    if (status !== "Resolved") report.resolvedAt = undefined;

    report.activity.push({
      type: "status",
      status,
      remark: remark || `Report ${changes.join(" and ")}.`,
      by: req.user._id,
      byName: req.user.name,
      byRole: "admin"
    });
    await report.save();

    await notifyUser(report.user._id, {
      title: `${report.trackingId} is now ${status}`,
      message: remark || `Your report "${report.title}" was updated.`,
      type: "status",
      report: report._id
    });

    // email is optional, don't make the admin wait for it
    sendStatusEmail(report.user.email, report.trackingId, status, remark)
      .catch(err => console.error("Email failed:", err.message));

    res.json({ report });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/reports/:id
export const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });

    removeFiles(report.attachments);
    await Notification.deleteMany({ report: report._id });

    res.json({ message: "Report deleted." });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users?search=&role=
export const getUsers = async (req, res, next) => {
  try {
    const { search = "", role = "" } = req.query;
    const query = {};
    if (["user", "admin"].includes(role)) query.role = role;
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      query.$or = [{ name: rx }, { email: rx }];
    }

    const users = await User.find(query).sort({ createdAt: -1 }).limit(500);
    const counts = await Report.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }]);

    const reportCount = {};
    counts.forEach(c => { reportCount[String(c._id)] = c.count; });

    res.json({
      users: users.map(u => ({ ...u.toSafeJSON(), reportCount: reportCount[String(u._id)] || 0 }))
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/users/:id  (change role or activate / deactivate)
export const updateUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot change your own role or status." });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    if (req.body.role !== undefined) user.role = req.body.role;
    if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
    await user.save();

    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
};
