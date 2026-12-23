import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Form, Pagination } from "react-bootstrap";
import { Download, FilterX, Search, SearchX } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import useDebounce from "../../hooks/useDebounce";
import ReportsTable from "../../components/report/ReportsTable";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import { CATEGORY_NAMES, SEVERITIES, STATUSES } from "../../utils/constants";
import { errorText, formatDate } from "../../utils/format";

const csvCell = v => `"${String(v ?? "").replace(/"/g, '""')}"`;

export default function ManageReports() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [data, setData] = useState(null);
  const [exporting, setExporting] = useState(false);
  const q = useDebounce(search);

  const filters = {
    status: params.get("status") || "",
    category: params.get("category") || "",
    severity: params.get("severity") || "",
    sort: params.get("sort") || "newest",
    page: Number(params.get("page")) || 1
  };

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if ((params.get("search") || "") !== q) setFilter("search", q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const query = params.toString();
  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/admin/reports?limit=10&${query}`);
      setData(data);
    } catch (e) { toast(errorText(e), "danger"); }
  }, [query, toast]);
  useEffect(() => { load(); }, [load]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const p = new URLSearchParams(params); p.delete("page");
      const { data } = await api.get(`/admin/reports?limit=100&${p}`);
      const header = ["Tracking ID", "Title", "Category", "Severity", "Status", "Reported by", "Email", "Platform", "Financial loss", "Submitted"];
      const rows = data.reports.map(r => [r.trackingId, r.title, r.category, r.severity, r.status, r.user?.name, r.user?.email, r.incidentPlatform, r.financialLoss, formatDate(r.createdAt)]);
      const csv = [header, ...rows].map(row => row.map(csvCell).join(",")).join("\n");
      const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = `incident-reports-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
      URL.revokeObjectURL(url);
      toast(`Exported ${rows.length} reports.`, "info");
    } catch (e) { toast(errorText(e), "danger"); }
    finally { setExporting(false); }
  };

  const hasFilters = filters.status || filters.category || filters.severity || search;
  const pg = data?.pagination;

  return (
    <>
      <PageHeader eyebrow="Case management" title="Manage incident reports" subtitle="Search, filter and update every report submitted to the platform."
        actions={<button className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={exportCsv} disabled={exporting}><Download size={16} /> {exporting ? "Exporting..." : "Export CSV"}</button>} />
      <div className="cy-card">
        <div className="cy-toolbar">
          <div className="cy-tabs">
            {["", ...STATUSES].map(s => (
              <button key={s || "all"} className={`cy-tab ${filters.status === s ? "active" : ""}`} onClick={() => setFilter("status", s)}>{s || "All"}</button>
            ))}
          </div>
        </div>
        <div className="cy-toolbar pt-0">
          <div className="cy-search flex-grow-1">
            <Search size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by tracking ID, title, platform, user name or email..." />
          </div>
          <Form.Select size="sm" className="cy-select" value={filters.category} onChange={e => setFilter("category", e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {CATEGORY_NAMES.map(c => <option key={c}>{c}</option>)}
          </Form.Select>
          <Form.Select size="sm" className="cy-select" value={filters.severity} onChange={e => setFilter("severity", e.target.value)} aria-label="Severity">
            <option value="">All severities</option>
            {SEVERITIES.map(s => <option key={s}>{s}</option>)}
          </Form.Select>
          <Form.Select size="sm" className="cy-select" value={filters.sort} onChange={e => setFilter("sort", e.target.value)} aria-label="Sort">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="updated">Recently updated</option>
          </Form.Select>
          {hasFilters && <button className="btn btn-sm cy-btn-ghost btn-outline-light" onClick={() => { setSearch(""); setParams({}, { replace: true }); }}><FilterX size={15} /> Clear</button>}
        </div>

        {!data ? <Loader /> : data.reports.length ? (
          <>
            <ReportsTable reports={data.reports} admin />
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 p-3 border-top cy-border">
              <small className="cy-muted">Showing {(pg.page - 1) * pg.limit + 1}–{Math.min(pg.page * pg.limit, pg.total)} of {pg.total} reports</small>
              {pg.pages > 1 && (
                <Pagination size="sm" className="mb-0 cy-pagination">
                  <Pagination.Prev disabled={pg.page === 1} onClick={() => setFilter("page", String(pg.page - 1))} />
                  {Array.from({ length: pg.pages }, (_, i) => i + 1)
                    .filter(n => n === 1 || n === pg.pages || Math.abs(n - pg.page) <= 1)
                    .map((n, i, arr) => (
                      <span key={n} className="d-flex">
                        {i > 0 && n - arr[i - 1] > 1 && <Pagination.Ellipsis disabled />}
                        <Pagination.Item active={n === pg.page} onClick={() => setFilter("page", String(n))}>{n}</Pagination.Item>
                      </span>
                    ))}
                  <Pagination.Next disabled={pg.page === pg.pages} onClick={() => setFilter("page", String(pg.page + 1))} />
                </Pagination>
              )}
            </div>
          </>
        ) : <EmptyState icon={SearchX} title="No reports match these filters" text="Try clearing the filters or using a different search term." />}
      </div>
    </>
  );
}
