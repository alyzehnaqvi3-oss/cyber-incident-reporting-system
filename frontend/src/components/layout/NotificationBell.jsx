import { Link, useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import { Bell, CheckCheck } from "lucide-react";
import api from "../../services/api";
import { timeAgo } from "../../utils/format";

export default function NotificationBell({ notifications, unread, reload }) {
  const navigate = useNavigate();

  const openNotification = async n => {
    if (!n.read) await api.patch(`/notifications/${n._id}/read`).catch(() => {});
    reload();
    const reportId = n.report?._id || n.report;
    if (reportId) navigate(`/reports/${reportId}`);
  };

  const markAllRead = async () => {
    await api.patch("/notifications/read-all").catch(() => {});
    reload();
  };

  return (
    <Dropdown align="end" onToggle={open => open && reload()}>
      <Dropdown.Toggle as="button" className="btn cy-icon-btn position-relative cy-no-caret" aria-label="Notifications">
        <Bell size={19} />
        {unread > 0 && <span className="cy-dot-badge">{unread > 9 ? "9+" : unread}</span>}
      </Dropdown.Toggle>

      <Dropdown.Menu className="cy-dropdown cy-notif-menu p-0">
        <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom cy-border">
          <strong className="small">Notifications</strong>
          {unread > 0 && (
            <button className="btn btn-link btn-sm p-0 cy-link small" onClick={markAllRead}>
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
        </div>

        <div className="cy-notif-list">
          {notifications.length === 0 && <div className="text-center cy-muted small py-4">You're all caught up.</div>}
          {notifications.map(n => (
            <Dropdown.Item as="button" key={n._id} onClick={() => openNotification(n)} className={`cy-notif-item ${n.read ? "" : "unread"}`}>
              <div className="fw-semibold small text-wrap">{n.title}</div>
              {n.message && <div className="small cy-muted text-wrap cy-clamp-2">{n.message}</div>}
              <small className="cy-muted">{timeAgo(n.createdAt)}</small>
            </Dropdown.Item>
          ))}
        </div>

        <Link to="/notifications" className="d-block text-center small py-2 border-top cy-border cy-link">View all notifications</Link>
      </Dropdown.Menu>
    </Dropdown>
  );
}
