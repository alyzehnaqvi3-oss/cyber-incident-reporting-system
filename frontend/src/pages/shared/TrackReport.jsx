import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Search, SearchX } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import SeverityBadge from "../../components/common/SeverityBadge";
import StatusBadge from "../../components/common/StatusBadge";
import StatusStepper from "../../components/report/StatusStepper";
import Timeline from "../../components/report/Timeline";
import { errorText, formatDate, timeAgo } from "../../utils/format";

export default function TrackReport() {
  const { isAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [value, setValue] = useState(params.get("id") || "");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async id => {
    if (!id) return;
    setBusy(true); setError(""); setReport(null);
    try {
      const { data } = await api.get(`/reports/track/${encodeURIComponent(id.trim())}`);
      setReport(data.report);
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => {
    const id = params.get("id");
    if (id) { setValue(id); lookup(id); }
  }, [params, lookup]);

  const submit = e => {
    e.preventDefault();
    if (value.trim()) setParams({ id: value.trim().toUpperCase() });
  };

  return (
    <>
      <PageHeader eyebrow="Tracking" title={isAdmin ? "Find a report by tracking ID" : "Track your report"}
        subtitle="Enter the tracking ID you received after submitting a report, e.g. CIR-20261221-7F3A2C." />

      <form className="cy-card cy-track-form p-3 p-md-4 mb-4" onSubmit={submit}>
        <div className="d-flex flex-column flex-sm-row gap-2">
          <div className="cy-search cy-search-lg flex-grow-1">
            <Search size={18} />
            <input value={value} onChange={e => setValue(e.target.value)} placeholder="CIR-YYYYMMDD-XXXXXX" className="cy-mono" aria-label="Tracking ID" />
          </div>
          <button className="btn btn-primary cy-btn px-4" disabled={busy || !value.trim()}>{busy ? "Searching..." : "Track report"}</button>
        </div>
      </form>

      {error && <div className="cy-card"><EmptyState icon={SearchX} title="Report not found" text={error} /></div>}

      {report && (
        <div className="cy-card p-3 p-md-4">
          <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
            <div>
              <span className="cy-mono small">{report.trackingId}</span>
              <h2 className="h5 fw-bold mt-1 mb-2">{report.title}</h2>
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <StatusBadge status={report.status} />
                <SeverityBadge severity={report.severity} />
                <small className="cy-muted">{report.category} · Submitted {formatDate(report.createdAt)} · Updated {timeAgo(report.updatedAt)}</small>
              </div>
            </div>
            <div><Link to={`/reports/${report._id}`} className="btn btn-primary cy-btn">Open full report <ArrowRight size={16} /></Link></div>
          </div>
          <StatusStepper status={report.status} />
          <hr className="cy-border my-4" />
          <h6 className="mb-3">Activity</h6>
          <Timeline items={report.activity} />
        </div>
      )}
    </>
  );
}
