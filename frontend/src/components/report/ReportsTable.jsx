import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import SeverityBadge from "../common/SeverityBadge";
import StatusBadge from "../common/StatusBadge";
import { categoryIcon } from "../../utils/constants";
import { formatDate } from "../../utils/format";

export default function ReportsTable({ reports, admin = false, compact = false }) {
  const navigate = useNavigate();
  // on admin and small tables the date goes under the tracking id to save space
  const dateUnderId = admin || compact;
  return (
    <div className="table-responsive">
      <table className="table cy-table align-middle mb-0">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Tracking ID</th>
            {admin && <th className="d-none d-lg-table-cell">Reported by</th>}
            {!compact && <th className="d-none d-md-table-cell">Severity</th>}
            {!dateUnderId && <th className="d-none d-sm-table-cell">Submitted</th>}
            <th>Status</th>
            <th aria-label="Open" />
          </tr>
        </thead>
        <tbody>
          {reports.map(r => {
            const Icon = categoryIcon(r.category);
            return (
              <tr key={r._id} role="button" tabIndex={0} onClick={() => navigate(`/reports/${r._id}`)}
                onKeyDown={e => e.key === "Enter" && navigate(`/reports/${r._id}`)}>
                <td>
                  <div className="d-flex align-items-center gap-3">
                    <span className="cy-cat-icon d-none d-sm-inline-flex"><Icon size={17} /></span>
                    <div className="cy-cell-main">
                      <div className="fw-semibold text-truncate">{r.title}</div>
                      <small className="cy-muted">{r.category}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="cy-mono">{r.trackingId}</span>
                  {dateUnderId && <small className="d-block cy-muted">{formatDate(r.createdAt)}</small>}
                </td>
                {admin && (
                  <td className="d-none d-lg-table-cell">
                    <div className="small fw-medium text-truncate cy-cell-user">{r.user?.name || "-"}</div>
                    <small className="cy-muted text-truncate d-block cy-cell-user">{r.user?.email}</small>
                  </td>
                )}
                {!compact && <td className="d-none d-md-table-cell"><SeverityBadge severity={r.severity} /></td>}
                {!dateUnderId && <td className="d-none d-sm-table-cell small cy-text-soft text-nowrap">{formatDate(r.createdAt)}</td>}
                <td><StatusBadge status={r.status} /></td>
                <td className="text-end"><ChevronRight size={18} className="cy-muted" /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
