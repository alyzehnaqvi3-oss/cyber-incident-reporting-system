import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BellOff, CheckCheck, FilePlus2, MessageSquare, RefreshCw, Trash2 } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import { errorText, formatDateTime, timeAgo } from "../../utils/format";

const ICON = { status: RefreshCw, comment: MessageSquare, "new-report": FilePlus2, system: Bell };

export default function Notifications() {
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [unread, setUnread] = useState(0);
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/notifications?limit=100");
      setItems(data.notifications);
      setUnread(data.unread);
    } catch (e) { toast(errorText(e), "danger"); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const changed = () => { load(); window.dispatchEvent(new Event("cir:notifications-changed")); };

  const open = async n => {
    if (!n.read) await api.patch(`/notifications/${n._id}/read`).catch(() => {});
    changed();
    if (n.report) navigate(`/reports/${n.report._id || n.report}`);
  };
  const readAll = async () => { await api.patch("/notifications/read-all"); toast("All notifications marked as read.", "info"); changed(); };
  const clearRead = async () => { await api.delete("/notifications"); toast("Read notifications cleared.", "info"); changed(); };

  const list = (items || []).filter(n => filter === "all" || !n.read);

  return (
    <>
      <PageHeader eyebrow="Inbox" title="Notifications" subtitle={unread ? `You have ${unread} unread notification${unread > 1 ? "s" : ""}.` : "You're all caught up."}
        actions={<>
          <button className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={readAll} disabled={!unread}><CheckCheck size={16} /> Mark all read</button>
          <button className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={clearRead}><Trash2 size={16} /> Clear read</button>
        </>} />
      <div className="cy-card">
        <div className="cy-toolbar">
          <div className="cy-tabs">
            <button className={`cy-tab ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>All</button>
            <button className={`cy-tab ${filter === "unread" ? "active" : ""}`} onClick={() => setFilter("unread")}>Unread {unread > 0 && <span className="cy-count">{unread}</span>}</button>
          </div>
        </div>
        {!items ? <Loader /> : list.length ? (
          <ul className="list-unstyled mb-0 cy-notif-page">
            {list.map(n => {
              const Icon = ICON[n.type] || Bell;
              return (
                <li key={n._id}>
                  <button className={`cy-notif-row w-100 text-start ${n.read ? "" : "unread"}`} onClick={() => open(n)}>
                    <span className="cy-notif-icon"><Icon size={17} /></span>
                    <span className="flex-grow-1 overflow-hidden">
                      <span className="d-block fw-semibold small">{n.title}</span>
                      {n.message && <span className="d-block small cy-muted cy-clamp-2">{n.message}</span>}
                    </span>
                    <small className="cy-muted text-nowrap" title={formatDateTime(n.createdAt)}>{timeAgo(n.createdAt)}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : <EmptyState icon={BellOff} title="No notifications" text="Updates about your reports will appear here." />}
      </div>
    </>
  );
}
