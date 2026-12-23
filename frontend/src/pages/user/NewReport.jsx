import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Form } from "react-bootstrap";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, FileText, Image as ImageIcon, Info, Send, ShieldAlert, UploadCloud, X
} from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/common/PageHeader";
import SeverityBadge from "../../components/common/SeverityBadge";
import {
  ACCEPTED_FILES, CATEGORIES, MAX_FILE_SIZE, MAX_FILES, SEVERITIES, SEVERITY_COLORS, SEVERITY_HINTS, categoryIcon
} from "../../utils/constants";
import { errorText, formatDate, formatMoney, formatSize } from "../../utils/format";

const STEPS = ["Incident type", "Details", "Evidence", "Review"];
// Local calendar date (toISOString alone would give the UTC date, which is wrong after midnight in UTC+ zones).
const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const EMPTY = {
  category: "", title: "", incidentDate: today(), incidentPlatform: "", severity: "Medium",
  financialLoss: "", description: "", suspectInfo: "", evidenceDescription: ""
};

export default function NewReport() {
  const toast = useToast();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const addFiles = list => {
    setError("");
    const incoming = Array.from(list);
    const next = [...files];
    for (const f of incoming) {
      if (next.length >= MAX_FILES) { setError(`You can attach up to ${MAX_FILES} files.`); break; }
      if (!ACCEPTED_FILES.split(",").includes(f.type)) { setError(`"${f.name}" is not a supported file type.`); continue; }
      if (f.size > MAX_FILE_SIZE) { setError(`"${f.name}" is larger than 5 MB.`); continue; }
      if (!next.some(x => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setFiles(next);
  };

  const validateStep = () => {
    if (step === 0 && !form.category) return "Please choose the type of incident.";
    if (step === 1) {
      if (form.title.trim().length < 5) return "Please enter a title of at least 5 characters.";
      if (!form.incidentDate) return "Please select the incident date.";
      if (form.incidentDate > today()) return "The incident date cannot be in the future.";
      if (form.description.trim().length < 30) return "Please describe the incident in at least 30 characters.";
      if (form.financialLoss && Number(form.financialLoss) < 0) return "Financial loss cannot be negative.";
    }
    return "";
  };

  const next = () => {
    const msg = validateStep();
    if (msg) return setError(msg);
    setError("");
    setStep(s => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const back = () => { setError(""); setStep(s => Math.max(s - 1, 0)); };

  const submit = async () => {
    if (!confirm) return setError("Please confirm that the information is accurate.");
    setBusy(true); setError("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      files.forEach(f => body.append("evidence", f));
      const { data } = await api.post("/reports", body);
      setCreated(data.report);
      toast("Your report has been submitted successfully.");
      window.dispatchEvent(new Event("cir:notifications-changed"));
    } catch (e) {
      setError(errorText(e));
    } finally { setBusy(false); }
  };

  if (created) {
    return (
      <div className="cy-card cy-success text-center mx-auto">
        <span className="cy-success-icon"><CheckCircle2 size={40} /></span>
        <h1 className="h3 mt-4">Report submitted successfully</h1>
        <p className="cy-muted">Your incident has been received and queued for review. Save your tracking ID to follow the progress.</p>
        <div className="cy-tracking-box my-4">
          <small className="cy-muted d-block mb-1">Your tracking ID</small>
          <div className="d-flex align-items-center justify-content-center gap-2">
            <span className="cy-mono fs-4">{created.trackingId}</span>
            <button className="btn cy-icon-btn" title="Copy" onClick={() => navigator.clipboard?.writeText(created.trackingId).then(() => toast("Tracking ID copied.", "info"))}><Copy size={17} /></button>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2 justify-content-center">
          <button className="btn btn-primary cy-btn" onClick={() => navigate(`/reports/${created._id}`)}>View report <ArrowRight size={16} /></button>
          <button className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={() => { setCreated(null); setForm(EMPTY); setFiles([]); setStep(0); setConfirm(false); }}>Report another incident</button>
        </div>
      </div>
    );
  }

  const CatIcon = categoryIcon(form.category);

  return (
    <>
      <PageHeader eyebrow="New incident report" title="Report a cyber incident" subtitle="Answer a few questions. It takes about 3 minutes." />

      <div className="cy-wizard-steps mb-4">
        {STEPS.map((s, i) => (
          <div key={s} className={`cy-wizard-step ${i < step ? "done" : i === step ? "active" : ""}`}>
            <span className="cy-wizard-dot">{i < step ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
            <span className="d-none d-sm-inline">{s}</span>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="cy-card p-3 p-md-4">
            {error && <div className="alert alert-danger cy-alert py-2 small d-flex gap-2 align-items-center"><ShieldAlert size={16} /> {error}</div>}

            {step === 0 && (
              <>
                <h5 className="mb-1">What kind of incident happened?</h5>
                <p className="cy-muted small mb-4">Choose the option that best describes it. You can explain the details in the next step.</p>
                <div className="row g-3">
                  {CATEGORIES.map(c => (
                    <div className="col-sm-6 col-lg-4" key={c.name}>
                      <button type="button" onClick={() => { setForm(f => ({ ...f, category: c.name })); setError(""); }}
                        className={`cy-option w-100 h-100 text-start ${form.category === c.name ? "selected" : ""}`}>
                        <span className="cy-cat-icon"><c.icon size={18} /></span>
                        <strong className="d-block mt-2">{c.name}</strong>
                        <small className="cy-muted">{c.hint}</small>
                        {form.category === c.name && <span className="cy-option-check"><Check size={13} strokeWidth={3} /></span>}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h5 className="mb-1">Tell us what happened</h5>
                <p className="cy-muted small mb-4">Be as specific as possible. Dates, amounts, usernames and websites help the review team act faster.</p>
                <div className="row g-3">
                  <div className="col-12">
                    <Form.Label>Incident title <span className="text-danger">*</span></Form.Label>
                    <Form.Control value={form.title} onChange={set("title")} maxLength={120} placeholder="e.g. Money deducted after clicking a fake bank SMS link" />
                    <div className="d-flex justify-content-end"><small className="cy-muted">{form.title.length}/120</small></div>
                  </div>
                  <div className="col-md-6">
                    <Form.Label>Date of incident <span className="text-danger">*</span></Form.Label>
                    <Form.Control type="date" value={form.incidentDate} max={today()} onChange={set("incidentDate")} />
                  </div>
                  <div className="col-md-6">
                    <Form.Label>Platform / website / app</Form.Label>
                    <Form.Control value={form.incidentPlatform} onChange={set("incidentPlatform")} maxLength={120} placeholder="e.g. WhatsApp, Facebook, Email, Bank app" />
                  </div>
                  <div className="col-12">
                    <Form.Label>How serious is it?</Form.Label>
                    <div className="row g-2">
                      {SEVERITIES.map(s => (
                        <div className="col-6 col-md-3" key={s}>
                          <button type="button" onClick={() => setForm(f => ({ ...f, severity: s }))}
                            className={`cy-option cy-sev-option w-100 text-start ${form.severity === s ? "selected" : ""}`} style={{ "--sev": SEVERITY_COLORS[s] }}>
                            <strong className="d-flex align-items-center gap-2"><i className="cy-sev-dot" />{s}</strong>
                            <small className="cy-muted">{SEVERITY_HINTS[s]}</small>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <Form.Label>Financial loss (Rs) <span className="cy-muted">(if any)</span></Form.Label>
                    <Form.Control type="number" min="0" step="1" value={form.financialLoss} onChange={set("financialLoss")} placeholder="0" />
                  </div>
                  <div className="col-12">
                    <Form.Label>Describe the incident <span className="text-danger">*</span></Form.Label>
                    <Form.Control as="textarea" rows={6} value={form.description} onChange={set("description")} maxLength={5000}
                      placeholder="What happened? When did you notice it? What did the attacker ask for or do? Have you taken any steps already?" />
                    <div className="d-flex justify-content-between">
                      <small className={form.description.trim().length < 30 ? "text-warning" : "cy-muted"}>Minimum 30 characters</small>
                      <small className="cy-muted">{form.description.length}/5000</small>
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h5 className="mb-1">Evidence &amp; suspect details</h5>
                <p className="cy-muted small mb-4">Attach screenshots, receipts or documents. This step is optional but strongly recommended.</p>
                <div
                  className={`cy-dropzone ${dragging ? "dragging" : ""}`}
                  onClick={() => fileInput.current?.click()}
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={e => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
                  role="button" tabIndex={0} onKeyDown={e => e.key === "Enter" && fileInput.current?.click()}
                >
                  <UploadCloud size={34} />
                  <strong className="mt-2">Drag &amp; drop files here, or click to browse</strong>
                  <small className="cy-muted">PNG, JPG, WEBP, GIF, PDF or TXT · up to {MAX_FILES} files · 5 MB each</small>
                  <input ref={fileInput} type="file" multiple accept={ACCEPTED_FILES} hidden onChange={e => { addFiles(e.target.files); e.target.value = ""; }} />
                </div>
                {files.length > 0 && (
                  <ul className="list-unstyled cy-file-list mt-3">
                    {files.map((f, i) => (
                      <li key={f.name + f.size}>
                        <span className="cy-file-icon">{f.type.startsWith("image/") ? <ImageIcon size={16} /> : <FileText size={16} />}</span>
                        <span className="flex-grow-1 text-truncate small">{f.name}</span>
                        <small className="cy-muted">{formatSize(f.size)}</small>
                        <button type="button" className="btn cy-icon-btn btn-sm" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}><X size={15} /></button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="row g-3 mt-1">
                  <div className="col-12">
                    <Form.Label>Describe your evidence</Form.Label>
                    <Form.Control as="textarea" rows={3} maxLength={1000} value={form.evidenceDescription} onChange={set("evidenceDescription")}
                      placeholder="e.g. Screenshot of the SMS, bank alert showing the transaction ID, chat history with the seller..." />
                  </div>
                  <div className="col-12">
                    <Form.Label>Suspect information <span className="cy-muted">(if known)</span></Form.Label>
                    <Form.Control as="textarea" rows={3} maxLength={1000} value={form.suspectInfo} onChange={set("suspectInfo")}
                      placeholder="Phone numbers, usernames, profile links, email addresses, bank account or wallet details used by the suspect." />
                  </div>
                </div>
                <div className="cy-note mt-3"><Info size={16} /> Never include your own passwords, PINs or OTP codes anywhere in the report.</div>
              </>
            )}

            {step === 3 && (
              <>
                <h5 className="mb-1">Review your report</h5>
                <p className="cy-muted small mb-4">Check the information below before submitting. You can go back to make changes.</p>
                <div className="cy-review">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="cy-cat-icon lg"><CatIcon size={20} /></span>
                    <div>
                      <div className="fw-semibold">{form.title}</div>
                      <small className="cy-muted">{form.category}</small>
                    </div>
                    <span className="ms-auto"><SeverityBadge severity={form.severity} /></span>
                  </div>
                  <div className="row g-3 small">
                    <div className="col-sm-4"><div className="cy-label">Incident date</div>{formatDate(form.incidentDate)}</div>
                    <div className="col-sm-4"><div className="cy-label">Platform</div>{form.incidentPlatform || "-"}</div>
                    <div className="col-sm-4"><div className="cy-label">Financial loss</div>{form.financialLoss ? formatMoney(form.financialLoss) : "None"}</div>
                    <div className="col-12"><div className="cy-label">Description</div><p className="mb-0 cy-pre">{form.description}</p></div>
                    {form.evidenceDescription && <div className="col-12"><div className="cy-label">Evidence notes</div><p className="mb-0 cy-pre">{form.evidenceDescription}</p></div>}
                    {form.suspectInfo && <div className="col-12"><div className="cy-label">Suspect information</div><p className="mb-0 cy-pre">{form.suspectInfo}</p></div>}
                    <div className="col-12"><div className="cy-label">Attachments</div>{files.length ? files.map(f => f.name).join(", ") : "No files attached"}</div>
                  </div>
                </div>
                <Form.Check className="mt-4 small cy-text-soft" id="confirm" checked={confirm} onChange={e => setConfirm(e.target.checked)}
                  label="I confirm this information is true and accurate to the best of my knowledge, and I understand that false reports may lead to account suspension." />
              </>
            )}

            <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top cy-border">
              {step === 0 ? (
                <Link to="/dashboard" className="btn btn-link cy-link px-0">Cancel</Link>
              ) : (
                <button type="button" className="btn btn-outline-light cy-btn cy-btn-ghost" onClick={back} disabled={busy}><ArrowLeft size={16} /> Back</button>
              )}
              {step < STEPS.length - 1 ? (
                <button type="button" className="btn btn-primary cy-btn" onClick={next}>Continue <ArrowRight size={16} /></button>
              ) : (
                <button type="button" className="btn btn-primary cy-btn" onClick={submit} disabled={busy}>
                  {busy ? <><span className="spinner-border spinner-border-sm" /> Submitting...</> : <><Send size={16} /> Submit report</>}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="cy-card p-4 cy-sticky">
            <h6 className="mb-3">Before you submit</h6>
            <ul className="cy-check-list small mb-4">
              <li>Keep all original messages, emails and receipts.</li>
              <li>Take screenshots that show dates, numbers and usernames.</li>
              <li>If money is involved, call your bank's official helpline right away.</li>
              <li>Change passwords of any affected account and enable 2FA.</li>
            </ul>
            <div className="cy-note"><ShieldAlert size={16} /> Your report and evidence are visible only to you and authorized administrators.</div>
          </div>
        </div>
      </div>
    </>
  );
}
