import { Container } from "react-bootstrap";
import { Activity, FileLock2, ShieldCheck } from "lucide-react";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <section className="cy-auth">
      <div className="cy-grid-bg" aria-hidden="true" />
      <Container className="position-relative">
        <div className="row g-5 align-items-center justify-content-center">
          <div className="col-lg-5 d-none d-lg-block">
            <div className="cy-eyebrow mb-3">Secure access</div>
            <h1 className="cy-hero-title fs-1">Your report matters.<br /><span className="cy-gradient-text">We keep it safe.</span></h1>
            <p className="cy-muted mt-3 mb-4">Sign in to submit incidents, upload evidence and follow your case from submission to resolution.</p>
            <ul className="list-unstyled cy-auth-points">
              <li><ShieldCheck size={18} /> Passwords are hashed with bcrypt, never stored in plain text</li>
              <li><FileLock2 size={18} /> Evidence files are private to you and the review team</li>
              <li><Activity size={18} /> Complete activity timeline for every report</li>
            </ul>
          </div>
          <div className="col-md-8 col-lg-5 offset-lg-1">
            <div className="cy-card cy-auth-card">
              <h2 className="h3 fw-bold mb-1">{title}</h2>
              <p className="cy-muted mb-4">{subtitle}</p>
              {children}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
