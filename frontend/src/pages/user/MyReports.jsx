import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus2, Search, SearchX } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import useDebounce from "../../hooks/useDebounce";
import ReportsTable from "../../components/report/ReportsTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import { STATUSES } from "../../utils/constants";
import { errorText } from "../../utils/format";

export default function MyReports() {
  const toast = useToast();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [reports, setReports] = useState(null);
  const q = useDebounce(search);

  useEffect(() => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("search", q);
    api.get(`/reports/mine?${params}`).then(r => setReports(r.data.reports)).catch(e => toast(errorText(e), "danger"));
  }, [status, q, toast]);

  return (
    <>
      <PageHeader eyebrow="My reports" title="Your incident reports" subtitle="Every report you have submitted, with its latest status."
        actions={<Link to="/reports/new" className="btn btn-primary cy-btn"><FilePlus2 size={16} /> Report incident</Link>} />
      <div className="cy-card">
        <div className="cy-toolbar">
          <div className="cy-tabs">
            {["", ...STATUSES].map(s => (
              <button key={s || "all"} className={`cy-tab ${status === s ? "active" : ""}`} onClick={() => setStatus(s)}>{s || "All"}</button>
            ))}
          </div>
          <div className="cy-search ms-lg-auto">
            <Search size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title or tracking ID..." />
          </div>
        </div>
        {!reports ? <Loader /> : reports.length ? <ReportsTable reports={reports} /> : (
          <EmptyState icon={SearchX} title={status || search ? "No matching reports" : "No reports yet"}
            text={status || search ? "Try a different status or search term." : "Reports you submit will appear here."}
            action={!status && !search && <Link to="/reports/new" className="btn btn-primary cy-btn btn-sm"><FilePlus2 size={15} /> Report an incident</Link>} />
        )}
      </div>
    </>
  );
}
