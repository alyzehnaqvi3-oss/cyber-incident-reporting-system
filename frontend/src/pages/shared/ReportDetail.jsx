import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Form } from "react-bootstrap";
import {
  ArrowLeft, Calendar, Copy, Download, FileText, Globe, Image as ImageIcon, Mail, MessageSquare, Paperclip, Phone, Save,
  Send, ShieldAlert, Trash2, User, Wallet
} from "lucide-react";
import api, { openAttachment } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import SeverityBadge from "../../components/common/SeverityBadge";
import StatusBadge from "../../components/common/StatusBadge";
import StatusStepper from "../../components/report/StatusStepper";
import Timeline from "../../components/report/Timeline";
import { SEVERITIES, STATUSES, categoryIcon } from "../../utils/constants";
import { errorText, formatDate, formatDateTime, formatMoney, formatSize } from "../../utils/format";
import { downloadReportPdf } from "../../utils/pdf";

function InfoItem({ icon: Icon, label, children }) {
  return (
    <div className="cy-info-item">
      <span className="cy-info-icon"><Icon size={16} /></span>
      <div className="overflow-hidden">
        <div className="cy-label">{label}</div>
        <div className="fw-medium text-break">{children}</div>
      </div>
    </div>
  );
}

function AdminPanel({ report, onUpdated, onDelete }) {
  const toast = useToast();
  const [form, setForm] = useState({ status: report.status, severity: report.severity, remark: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => { setForm({ status: report.status, severity: report.severity, remark: "" }); }, [report.status, report.severity]);

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/reports/${report._id}/status`, form);
      onUpdated(data.report);
      setForm(f => ({ ...f, remark: "" }));
      toast("Report updated and the user has been notified.");
    } catch (err) { toast(errorText(err), "danger"); }
    finally { setBusy(false); }
  };

  const quick = ["Evidence received and verified.", "Case forwarded to the relevant platform.", "Bank contacted regarding the transaction.", "Please provide additional evidence."];

  return (
    <form className="cy-card cy-admin-panel mb-4" onSubmit={submit}>
      <div className="cy-card-head"><div><h5 className="mb-0">Case actions</h5><small className="cy-muted">Visible only to administrators</small></div></div>
      <div className="px-3 pb-3">
        <div className="row g-2 mb-3">
          <div className="col-6">
            <Form.Label className="small">Status</Form.Label>
            <Form.Select size="sm" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </Form.Select>
          </div>
          <div className="col-6">
            <Form.Label className="small">Severity</Form.Label>
            <Form.Select size="sm" value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>
              {SEVERITIES.map(s => <option key={s}>{s}</option>)}
            </Form.Select>
          </div>
        </div>
        <Form.Label className="small">Remark for the user</Form.Label>
        <Form.Control as="textarea" rows={3} maxLength={1000} value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })} placeholder="Explain what has been done or what is needed next..." />
        <div className="d-flex flex-wrap gap-1 mt-2">
          {quick.map(q => <button type="button" key={q} className="cy-chip" onClick={() => setForm(f => ({ ...f, remark: q }))}>{q}</button>)}
        </div>
        <button className="btn btn-primary cy-btn w-100 mt-3" disabled={busy}><Save size={16} /> {busy ? "Saving..." : "Save & notify user"}</button>
        <button type="button" className="btn btn-outline-danger cy-btn w-100 mt-2" onClick={onDelete}><Trash2 size={16} /> Delete report</button>
      </div>
    </form>
  );
}

export default function ReportDetail() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/reports/${id}`);
      setReport(data.report);
    } catch (e) {
      if ([400, 404].includes(e.response?.status)) setNotFound(true);
      else toast(errorText(e), "danger");
    }
  }, [id, toast]);
  useEffect(() => { setReport(null); setNotFound(false); load(); }, [load]);

  const sendMessage = async e => {
    e.preventDefault();
    if (message.trim().length < 2) return;
    setSending(true);
    try {
      const { data } = await api.post(`/reports/${id}/comments`, { message });
      setReport(data.report);
      setMessage("");
      toast("Message added to the case timeline.");
    } catch (err) { toast(errorText(err), "danger"); }
    finally { setSending(false); }
  };

  const deleteReport = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/reports/${id}`);
      toast("Report deleted.", "info");
      navigate("/reports");
    } catch (e) { toast(errorText(e), "danger"); setDeleting(false); }
  };

  const viewFile = async a => {
    try { await openAttachment(report._id, a); } catch (e) { toast(errorText(e), "danger"); }
  };

  if (notFound) {
    return <div className="cy-card"><EmptyState icon={ShieldAlert} title="Report not found" text="This report does not exist or you do not have access to it."
      action={<Link to="/reports" className="btn btn-primary cy-btn btn-sm">Back to reports</Link>} /></div>;
  }
  if (!report) return <Loader text="Loading report..." />;

  const Icon = categoryIcon(report.category);
  const closed = ["Resolved", "Rejected"].includes(report.status);

  return (
    <>
      <button className="btn btn-link cy-link px-0 mb-3" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>

      <div className="cy-card p-3 p-md-4 mb-4">
        <div className="d-flex flex-column flex-lg-row gap-3 justify-content-between">
          <div className="d-flex gap-3">
            <span className="cy-cat-icon xl"><Icon size={24} /></span>
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <span className="cy-mono small">{report.trackingId}</span>
                <button className="btn cy-icon-btn btn-sm p-1" title="Copy tracking ID" onClick={() => navigator.clipboard?.writeText(report.trackingId).then(() => toast("Tracking ID copied.", "info"))}><Copy size={14} /></button>
              </div>
              <h1 className="h4 fw-bold mb-2">{report.title}</h1>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <StatusBadge status={report.status} />
                <SeverityBadge severity={report.severity} />
                <span className="cy-muted small">· {report.category} · Submitted {formatDate(report.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="d-flex gap-2 align-items-start">
            <button className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={() => downloadReportPdf(report)}><Download size={16} /> PDF summary</button>
          </div>
        </div>
        <div className="mt-4"><StatusStepper status={report.status} /></div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          {report.adminRemarks && (
            <div className="cy-remark mb-4">
              <MessageSquare size={18} />
              <div><strong className="d-block small mb-1">Latest remark from the review team</strong><span className="small">{report.adminRemarks}</span></div>
            </div>
          )}

          <div className="cy-card mb-4">
            <div className="cy-card-head"><h5 className="mb-0">Incident details</h5></div>
            <div className="px-3 px-md-4 pb-4">
              <div className="row g-3 mb-4">
                <div className="col-sm-6 col-lg-3"><InfoItem icon={Calendar} label="Incident date">{formatDate(report.incidentDate)}</InfoItem></div>
                <div className="col-sm-6 col-lg-3"><InfoItem icon={Globe} label="Platform">{report.incidentPlatform || "Not provided"}</InfoItem></div>
                <div className="col-sm-6 col-lg-3"><InfoItem icon={Wallet} label="Financial loss">{report.financialLoss ? formatMoney(report.financialLoss) : "None"}</InfoItem></div>
                <div className="col-sm-6 col-lg-3"><InfoItem icon={Calendar} label="Last updated">{formatDate(report.updatedAt)}</InfoItem></div>
              </div>
              <div className="cy-label mb-1">Description</div>
              <p className="cy-pre cy-text-soft">{report.description}</p>
              {report.suspectInfo && <>
                <div className="cy-label mb-1 mt-3">Suspect information</div>
                <p className="cy-pre cy-text-soft">{report.suspectInfo}</p>
              </>}
              {report.evidenceDescription && <>
                <div className="cy-label mb-1 mt-3">Evidence notes</div>
                <p className="cy-pre cy-text-soft mb-0">{report.evidenceDescription}</p>
              </>}
            </div>
          </div>

          <div className="cy-card mb-4">
            <div className="cy-card-head"><h5 className="mb-0"><Paperclip size={17} className="me-1" /> Evidence files</h5><small className="cy-muted">{report.attachments.length} file(s)</small></div>
            <div className="px-3 px-md-4 pb-4">
              {report.attachments.length ? (
                <div className="row g-2">
                  {report.attachments.map(a => (
                    <div className="col-md-6" key={a._id}>
                      <button className="cy-attachment w-100" onClick={() => viewFile(a)}>
                        <span className="cy-file-icon">{a.mimeType.startsWith("image/") ? <ImageIcon size={17} /> : <FileText size={17} />}</span>
                        <span className="text-start overflow-hidden flex-grow-1">
                          <span className="d-block small fw-medium text-truncate">{a.originalName}</span>
                          <small className="cy-muted">{formatSize(a.size)}</small>
                        </span>
                        <Download size={16} className="cy-muted" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : <p className="cy-muted small mb-0">No files were attached to this report.</p>}
            </div>
          </div>

          <div className="cy-card">
            <div className="cy-card-head"><h5 className="mb-0">{isAdmin ? "Message the reporter" : "Add follow-up information"}</h5></div>
            <form className="px-3 px-md-4 pb-4" onSubmit={sendMessage}>
              <Form.Control as="textarea" rows={3} maxLength={1000} value={message} onChange={e => setMessage(e.target.value)}
                placeholder={isAdmin ? "Write a message to the user. It will appear in their timeline and notifications." : closed ? "This case is closed, but you can still add information if something new happened." : "Share new details, answer a question from the review team, or ask for an update."} />
              <div className="d-flex justify-content-between align-items-center mt-2">
                <small className="cy-muted">{message.length}/1000</small>
                <button className="btn btn-primary cy-btn btn-sm" disabled={sending || message.trim().length < 2}><Send size={15} /> {sending ? "Sending..." : "Send"}</button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-xl-4">
          {isAdmin && <AdminPanel report={report} onUpdated={setReport} onDelete={() => setConfirmDelete(true)} />}
          {isAdmin && report.user && (
            <div className="cy-card mb-4">
              <div className="cy-card-head"><h5 className="mb-0">Reporter</h5></div>
              <div className="px-3 pb-3 d-flex flex-column gap-3">
                <InfoItem icon={User} label="Name">{report.user.name}</InfoItem>
                <InfoItem icon={Mail} label="Email"><a href={`mailto:${report.user.email}`} className="cy-link">{report.user.email}</a></InfoItem>
                <InfoItem icon={Phone} label="Phone">{report.user.phone || "Not provided"}</InfoItem>
              </div>
            </div>
          )}
          <div className="cy-card">
            <div className="cy-card-head"><h5 className="mb-0">Activity timeline</h5><small className="cy-muted">{report.activity.length} events</small></div>
            <div className="px-3 pb-3"><Timeline items={report.activity} /></div>
            {report.resolvedAt && <div className="px-3 pb-3 small cy-muted">Resolved on {formatDateTime(report.resolvedAt)}</div>}
          </div>
        </div>
      </div>

      <ConfirmModal show={confirmDelete} onHide={() => setConfirmDelete(false)} busy={deleting} onConfirm={deleteReport}
        title="Delete this report?" confirmText="Delete permanently"
        body={<>Report <span className="cy-mono">{report.trackingId}</span>, its evidence files and its timeline will be permanently deleted. This cannot be undone.</>} />
    </>
  );
}
