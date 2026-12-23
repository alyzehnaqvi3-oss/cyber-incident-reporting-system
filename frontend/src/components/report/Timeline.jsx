import StatusBadge from "../common/StatusBadge";
import { STATUS_COLORS } from "../../utils/constants";
import { formatDateTime } from "../../utils/format";

export default function Timeline({ items = [] }) {
  if (!items.length) return <p className="cy-muted small mb-0">No activity yet.</p>;
  return (
    <ul className="cy-timeline list-unstyled mb-0">
      {items.slice().reverse().map((a, i) => {
        const color = a.type === "comment" ? (a.byRole === "admin" ? "#22d3ee" : "#94a3b8") : STATUS_COLORS[a.status] || "#94a3b8";
        return (
          <li key={a._id || i} style={{ "--dot": color }}>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              {a.type === "comment" ? (
                <strong className="small">{a.byRole === "admin" ? "Message from review team" : "Your follow-up"}{a.byName ? ` · ${a.byName}` : ""}</strong>
              ) : (
                <StatusBadge status={a.status} />
              )}
              <small className="cy-muted ms-auto">{formatDateTime(a.createdAt)}</small>
            </div>
            {a.remark && <p className="mb-0 small cy-text-soft">{a.remark}</p>}
          </li>
        );
      })}
    </ul>
  );
}
