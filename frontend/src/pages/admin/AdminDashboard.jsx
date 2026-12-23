import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { AlertOctagon, ArrowRight, Banknote, CheckCircle2, ClipboardList, Clock3, RefreshCw, Users } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import ReportsTable from "../../components/report/ReportsTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { CHART_COLORS, SEVERITIES, SEVERITY_COLORS, STATUSES, STATUS_COLORS } from "../../utils/constants";
import { axis, tooltipStyle } from "../../utils/chartTheme";
import { errorText, formatMoney } from "../../utils/format";

export default function AdminDashboard() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (manual = false) => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/stats");
      setStats(data.stats);
      if (manual) toast("Dashboard refreshed.", "info");
    } catch (e) { toast(errorText(e), "danger"); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  if (!stats) return <Loader text="Loading analytics..." />;
  const statusData = STATUSES.map(s => ({ name: s, value: stats.byStatus[s] }));
  const resolutionRate = stats.total ? Math.round((stats.byStatus.Resolved / stats.total) * 100) : 0;

  return (
    <>
      <PageHeader eyebrow="Administration" title="Security operations overview" subtitle="Monitor incoming incidents, workload and resolution performance."
        actions={<>
          <button className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={() => load(true)} disabled={loading}><RefreshCw size={15} className={loading ? "cy-spin" : ""} /> Refresh</button>
          <Link to="/reports?status=Submitted" className="btn btn-primary cy-btn"><ClipboardList size={15} /> Review queue</Link>
        </>} />

      <div className="row g-3 mb-4">
        <div className="col-6 col-xl"><StatCard icon={ClipboardList} label="Total reports" value={stats.total} hint="All time" tone="#3b82f6" /></div>
        <div className="col-6 col-xl"><StatCard icon={Clock3} label="Open cases" value={stats.open} hint={`${stats.byStatus.Submitted} awaiting first review`} tone="#fbbf24" /></div>
        <div className="col-6 col-xl"><StatCard icon={AlertOctagon} label="Critical & open" value={stats.criticalOpen} hint="Need urgent attention" tone="#f87171" /></div>
        <div className="col-6 col-xl"><StatCard icon={CheckCircle2} label="Resolution rate" value={`${resolutionRate}%`} hint={`${stats.byStatus.Resolved} resolved`} tone="#34d399" /></div>
        <div className="col-12 col-sm-6 col-xl"><StatCard icon={Users} label="Registered users" value={stats.users} hint={`Reported loss ${formatMoney(stats.totalLoss)}`} tone="#22d3ee" /></div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-xl-8">
          <div className="cy-card h-100">
            <div className="cy-card-head">
              <div><h5 className="mb-0">Reports trend</h5><small className="cy-muted">New vs resolved reports, last 6 months</small></div>
              <div className="d-flex gap-3 small">
                <span className="cy-legend" style={{ "--c": "#3b82f6" }}>New</span>
                <span className="cy-legend" style={{ "--c": "#34d399" }}>Resolved</span>
              </div>
            </div>
            <div className="px-2 pb-3" style={{ height: 290 }}>
              <ResponsiveContainer>
                <AreaChart data={stats.trend} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gNew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b82f6" stopOpacity={0.35} /><stop offset="1" stopColor="#3b82f6" stopOpacity={0} /></linearGradient>
                    <linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34d399" stopOpacity={0.3} /><stop offset="1" stopColor="#34d399" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148,163,184,.08)" vertical={false} />
                  <XAxis dataKey="month" {...axis} />
                  <YAxis allowDecimals={false} {...axis} />
                  <Tooltip {...tooltipStyle} />
                  <Area type="monotone" dataKey="reports" name="New" stroke="#3b82f6" strokeWidth={2.5} fill="url(#gNew)" />
                  <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#34d399" strokeWidth={2.5} fill="url(#gRes)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="cy-card h-100">
            <div className="cy-card-head"><div><h5 className="mb-0">By category</h5><small className="cy-muted">Incident type distribution</small></div></div>
            {stats.byCategory.length ? (
              <>
                <div style={{ height: 190 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={stats.byCategory} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
                        {stats.byCategory.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Pie>
                      <Tooltip {...tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="list-unstyled px-3 pb-3 mb-0 small">
                  {stats.byCategory.slice(0, 5).map((c, i) => (
                    <li key={c.name} className="d-flex justify-content-between py-1">
                      <span className="cy-legend" style={{ "--c": CHART_COLORS[i % CHART_COLORS.length] }}>{c.name}</span><strong>{c.value}</strong>
                    </li>
                  ))}
                </ul>
              </>
            ) : <EmptyState title="No data yet" />}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="cy-card h-100">
            <div className="cy-card-head">
              <h5 className="mb-0">Latest submissions</h5>
              <Link to="/reports" className="cy-link small">Manage all <ArrowRight size={14} /></Link>
            </div>
            {stats.recent.length ? <ReportsTable reports={stats.recent} admin compact /> : <EmptyState title="No reports submitted yet" />}
          </div>
        </div>
        <div className="col-xl-4 d-flex flex-column gap-4">
          <div className="cy-card">
            <div className="cy-card-head"><h5 className="mb-0">Status overview</h5></div>
            <div className="px-2 pb-2" style={{ height: 180 }}>
              <ResponsiveContainer>
                <BarChart data={statusData} margin={{ top: 0, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" {...axis} fontSize={9} interval={0} tickFormatter={v => v.split(" ")[0]} />
                  <YAxis allowDecimals={false} {...axis} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="value" name="Reports" radius={[6, 6, 0, 0]} maxBarSize={34}>
                    {statusData.map(d => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="cy-card">
            <div className="cy-card-head"><h5 className="mb-0">Severity levels</h5><Banknote size={16} className="cy-muted" /></div>
            <div className="px-3 pb-3">
              {SEVERITIES.slice().reverse().map(s => {
                const v = stats.bySeverity[s];
                const pct = stats.total ? Math.round((v / stats.total) * 100) : 0;
                return (
                  <Link to={`/reports?severity=${s}`} key={s} className="d-block mb-3 text-decoration-none text-reset">
                    <div className="d-flex justify-content-between small mb-1"><span className="cy-text-soft">{s}</span><span><strong>{v}</strong> <span className="cy-muted">· {pct}%</span></span></div>
                    <div className="cy-bar"><span style={{ width: `${pct}%`, background: SEVERITY_COLORS[s] }} /></div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
