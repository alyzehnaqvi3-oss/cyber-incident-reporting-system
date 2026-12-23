import Notification from "../models/Notification.js";

// GET /api/notifications
export const getNotifications = async (req, res, next) => {
  try {
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 30);
    const [notifications, unread] = await Promise.all([
      Notification.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate("report", "trackingId"),
      Notification.countDocuments({ user: req.user._id, read: false })
    ]);
    res.json({ notifications, unread });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/notifications/read-all
export const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ message: "All notifications marked as read." });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/notifications/:id/read
export const markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found." });
    res.json({ notification });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/notifications  (removes the ones already read)
export const clearRead = async (req, res, next) => {
  try {
    await Notification.deleteMany({ user: req.user._id, read: true });
    res.json({ message: "Read notifications cleared." });
  } catch (err) {
    next(err);
  }
};
