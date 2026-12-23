import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";
import {
  Activity, ArrowRight, BellRing, CheckCircle2, Clock3, FileLock2, FilePlus2, FileText, LockKeyhole, MessagesSquare,
  Search, ShieldCheck, Upload, UserPlus
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { CATEGORIES } from "../../utils/constants";
import StatusBadge from "../../components/common/StatusBadge";

const steps = [
  { icon: UserPlus, title: "Create a free account", text: "Register in under a minute with your name and email address." },
  { icon: FilePlus2, title: "Submit the incident", text: "Use the guided form to describe what happened and attach evidence." },
  { icon: Search, title: "Get a tracking ID", text: "Every report receives a unique reference such as CIR-20261221-7F3A2C." },
  { icon: BellRing, title: "Follow every update", text: "See status changes, remarks and messages from the review team." }
];

const features = [
  { icon: FileLock2, title: "Protected evidence", text: "Screenshots and documents are stored privately and only visible to you and administrators." },
  { icon: Activity, title: "Live status tracking", text: "A clear timeline shows when your report was reviewed, updated or resolved." },
  { icon: MessagesSquare, title: "Two-way communication", text: "Reply to the review team and add follow-up details without filing a new report." },
  { icon: LockKeyhole, title: "Secure by design", text: "Encrypted passwords, token-based sessions and role-based access control." },
  { icon: FileText, title: "PDF case summary", text: "Download a formatted copy of your report for your bank, employer or records." },
  { icon: BellRing, title: "Instant notifications", text: "Get notified in your dashboard the moment your case changes status." }
];

export default function Home() {
  const { user } = useAuth();
  const reportLink = user ? (user.role === "admin" ? "/dashboard" : "/reports/new") : "/register";

  return (
    <>
      <section className="cy-hero">
        <div className="cy-grid-bg" aria-hidden="true" />
        <Container className="position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="cy-pill mb-4"><span className="cy-pulse" /> Secure cyber incident reporting · 24/7</span>
              <h1 className="cy-hero-title">
                Report cybercrime.<br />
                <span className="cy-gradient-text">Track every step.</span>
              </h1>
              <p className="cy-hero-lead">
                CyberReport helps individuals and organizations report phishing, fraud, hacking and harassment in minutes,
                with evidence upload, a unique tracking ID and real-time updates from the review team.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link to={reportLink} className="btn btn-primary btn-lg cy-btn">Report an incident <ArrowRight size={18} /></Link>
                <Link to={user ? "/track" : "/login"} className="btn btn-outline-light btn-lg cy-btn cy-btn-ghost"><Search size={18} /> Track a report</Link>
              </div>
              <div className="cy-hero-trust d-flex flex-wrap gap-4 mt-5">
                <span><ShieldCheck size={17} /> Confidential</span>
                <span><Clock3 size={17} /> Takes ~3 minutes</span>
                <span><CheckCircle2 size={17} /> Free to use</span>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="cy-hero-visual">
                <div className="cy-glow" />
                <div className="cy-mock cy-card">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="cy-mock-dot" /><span className="cy-mock-dot" /><span className="cy-mock-dot" />
                    <small className="cy-muted ms-2">Case overview</small>
                    <span className="cy-live ms-auto">● LIVE</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <small className="cy-muted">Tracking ID</small>
                      <div className="cy-mono fs-6">CIR-20261221-7F3A2C</div>
                    </div>
                    <StatusBadge status="In Progress" />
                  </div>
                  <div className="cy-mock-title">Unauthorized transaction from debit card</div>
                  <div className="cy-mock-progress my-3"><span style={{ width: "68%" }} /></div>
                  <div className="row g-2 mb-3">
                    <div className="col-4"><div className="cy-mock-kpi"><small>Severity</small><strong className="text-warning">High</strong></div></div>
                    <div className="col-4"><div className="cy-mock-kpi"><small>Evidence</small><strong>3 files</strong></div></div>
                    <div className="col-4"><div className="cy-mock-kpi"><small>Updated</small><strong>2h ago</strong></div></div>
                  </div>
                  <ul className="cy-mock-timeline list-unstyled mb-0">
                    <li className="c-violet"><strong>In Progress</strong><small>Bank has been contacted to freeze the transaction.</small></li>
                    <li className="c-amber"><strong>Under Review</strong><small>Evidence verified by the review team.</small></li>
                    <li className="c-blue"><strong>Submitted</strong><small>Report received with 3 attachments.</small></li>
                  </ul>
                </div>
                <div className="cy-float cy-float-1"><Upload size={16} /><span><strong>Evidence uploaded</strong><small>screenshot.png · 420 KB</small></span></div>
                <div className="cy-float cy-float-2"><BellRing size={16} /><span><strong>Status updated</strong><small>Your case is in progress</small></span></div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="cy-stats-band">
        <Container>
          <div className="row g-4 text-center">
            {[["9", "Incident categories"], ["24/7", "Online reporting"], ["5 MB", "Evidence per file"], ["100%", "Private & role-based"]].map(([v, l]) => (
              <div className="col-6 col-md-3" key={l}><div className="cy-band-value">{v}</div><div className="cy-muted small">{l}</div></div>
            ))}
          </div>
        </Container>
      </section>

      <section className="cy-section" id="how-it-works">
        <Container>
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <div className="cy-eyebrow mb-2">How it works</div>
            <h2 className="cy-section-title">From incident to resolution in four simple steps</h2>
            <p className="cy-muted">No paperwork and no waiting in queues. Everything happens online, with full visibility.</p>
          </div>
          <div className="row g-4">
            {steps.map((s, i) => (
              <div className="col-sm-6 col-lg-3" key={s.title}>
                <div className="cy-card cy-step-card h-100">
                  <span className="cy-step-num">0{i + 1}</span>
                  <span className="cy-feature-icon"><s.icon size={22} /></span>
                  <h5 className="mt-3">{s.title}</h5>
                  <p className="cy-muted small mb-0">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="cy-section cy-section-alt" id="categories">
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-5">
            <div>
              <div className="cy-eyebrow mb-2">What you can report</div>
              <h2 className="cy-section-title mb-0">Incident categories we handle</h2>
            </div>
            <Link to={reportLink} className="btn btn-outline-light cy-btn cy-btn-ghost">Start a report <ArrowRight size={16} /></Link>
          </div>
          <div className="row g-3">
            {CATEGORIES.map(c => (
              <div className="col-sm-6 col-lg-4" key={c.name}>
                <div className="cy-card cy-cat-card h-100 d-flex gap-3">
                  <span className="cy-cat-icon lg"><c.icon size={20} /></span>
                  <div>
                    <h6 className="mb-1">{c.name}</h6>
                    <p className="cy-muted small mb-0">{c.hint}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="cy-section">
        <Container>
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <div className="cy-eyebrow mb-2">Platform features</div>
            <h2 className="cy-section-title">Built for trust, speed and transparency</h2>
          </div>
          <div className="row g-4">
            {features.map(f => (
              <div className="col-md-6 col-lg-4" key={f.title}>
                <div className="cy-feature h-100">
                  <span className="cy-feature-icon"><f.icon size={22} /></span>
                  <div>
                    <h5>{f.title}</h5>
                    <p className="cy-muted small mb-0">{f.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="cy-section pt-0">
        <Container>
          <div className="cy-cta">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h2 className="cy-section-title mb-2">Been targeted by a cyber attack?</h2>
                <p className="mb-0 cy-text-soft">The sooner an incident is reported, the better the chance of limiting the damage. It only takes a few minutes.</p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link to={reportLink} className="btn btn-light btn-lg cy-btn fw-semibold">Report now <ArrowRight size={18} /></Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
