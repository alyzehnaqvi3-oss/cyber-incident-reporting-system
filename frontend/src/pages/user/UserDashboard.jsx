import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, CheckCircle2, ClipboardList, Clock3, FilePlus2, Lightbulb, Search } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import ReportsTable from "../../components/report/ReportsTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import StatCard from "../../components/common/StatCard";
import { STATUSES, STATUS_COLORS } from "../../utils/constants";
import { errorText } from "../../utils/format";

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const TIPS = [
  "Never share one-time passwords (OTPs) with anyone, not even someone claiming to be from your bank.",
  "Turn on two-factor authentication for your email first: it protects every account linked to it.",
  "Before paying an online seller, search their number and page name with the word \"scam\".",
  "Keep screenshots of suspicious messages with the date and sender visible, they make strong evidence."
];

export default function UserDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const tip = TIPS[new Date().getDate() % TIPS.length];

  const load = useCallback(async () => {
    try {
      const [s, r] = await Promise.all([api.get("/reports/summary"), api.get("/reports/mine")]);
      setData({ summary: s.data.summary, reports: r.data.reports });
    } catch (e) { toast(errorText(e), "danger"); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  if (!data) return <Loader text="Loading your dashboard..." />;
  const { summary, reports } = data;
  const open = summary.byStatus.Submitted + summary.byStatus["Under Review"] + summary.byStatus["In Progress"];

  return (
    <>
      <div className="cy-welcome cy-card mb-4">
        <div className="row align-items-center g-3">
          <div className="col-md-8">
            <div className="cy-eyebrow mb-2">{greeting()}</div>
            <h1 className="cy-page-title mb-2">Welcome back, {user.name.split(" ")[0]} 👋</h1>
            <p className="cy-text-soft mb-0">
              {open > 0 ? `You have ${open} open ${open === 1 ? "report" : "reports"} being handled by the review team.` : "You have no open reports. Stay safe online!"}
            </p>
          </div>
          <div className="col-md-4 d-flex gap-2 justify-content-md-end flex-wrap">
            <Link to="/reports/new" className="btn btn-primary cy-btn"><FilePlus2 size={16} /> Report incident</Link>
            <Link to="/track" className="btn btn-outline-light cy-btn cy-btn-ghost"><Search size={16} /> Track</Link>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><StatCard icon={ClipboardList} label="Total reports" value={summary.total} hint="All time" tone="#3b82f6" /></div>
        <div className="col-6 col-xl-3"><StatCard icon={Clock3} label="Awaiting review" value={summary.byStatus.Submitted + summary.byStatus["Under Review"]} hint="Submitted & under review" tone="#fbbf24" /></div>
        <div className="col-6 col-xl-3"><StatCard icon={Activity} label="In progress" value={summary.byStatus["In Progress"]} hint="Being actively handled" tone="#a78bfa" /></div>
        <div className="col-6 col-xl-3"><StatCard icon={CheckCircle2} label="Resolved" value={summary.byStatus.Resolved} hint="Closed cases" tone="#34d399" /></div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="cy-card h-100">
            <div className="cy-card-head">
              <h5 className="mb-0">Recent reports</h5>
              <Link to="/reports" className="cy-link small">View all <ArrowRight size={14} /></Link>
            </div>
            {reports.length ? <ReportsTable reports={reports.slice(0, 5)} compact /> : (
              <EmptyState title="No reports yet" text="When you report an incident it will appear here with its live status."
                action={<Link to="/reports/new" className="btn btn-primary cy-btn btn-sm"><FilePlus2 size={15} /> Report your first incident</Link>} />
            )}
          </div>
        </div>
        <div className="col-xl-4 d-flex flex-column gap-4">
          <div className="cy-card">
            <div className="cy-card-head"><h5 className="mb-0">Status breakdown</h5></div>
            <div className="p-3 pt-0">
              {STATUSES.map(s => {
                const v = summary.byStatus[s];
                const pct = summary.total ? Math.round((v / summary.total) * 100) : 0;
                return (
                  <div key={s} className="mb-3">
                    <div className="d-flex justify-content-between small mb-1"><span className="cy-text-soft">{s}</span><strong>{v}</strong></div>
                    <div className="cy-bar"><span style={{ width: `${pct}%`, background: STATUS_COLORS[s] }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="cy-card cy-tip p-4">
            <div className="d-flex align-items-center gap-2 mb-2"><Lightbulb size={18} /><strong>Safety tip of the day</strong></div>
            <p className="small cy-text-soft mb-3">{tip}</p>
            <Link to="/awareness" className="cy-link small">More safety tips <ArrowRight size={14} /></Link>
          </div>
        </div>
      </div>
    </>
  );
}
