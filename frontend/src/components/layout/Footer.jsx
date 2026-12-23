import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "../common/Logo";

export default function Footer() {
  return (
    <footer className="cy-footer">
      <Container>
        <div className="row g-4 pb-4">
          <div className="col-lg-4">
            <Logo />
            <p className="cy-muted small mt-3 mb-0 pe-lg-4">
              A secure platform for citizens and organizations to report cyber incidents, share evidence and follow every step of the review.
            </p>
          </div>
          <div className="col-6 col-lg-2">
            <h6 className="cy-footer-title">Platform</h6>
            <ul className="list-unstyled cy-footer-links">
              <li><Link to="/register">Report an incident</Link></li>
              <li><Link to="/login">Track a report</Link></li>
              <li><Link to="/awareness">Cyber safety tips</Link></li>
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h6 className="cy-footer-title">Incident types</h6>
            <ul className="list-unstyled cy-footer-links">
              <li><a href="/#categories">Phishing</a></li>
              <li><a href="/#categories">Financial fraud</a></li>
              <li><a href="/#categories">Account hacking</a></li>
            </ul>
          </div>
          <div className="col-lg-4">
            <h6 className="cy-footer-title">Help desk</h6>
            <ul className="list-unstyled cy-footer-links cy-footer-contact">
              <li><Phone size={15} /> Emergency? Contact your local cybercrime authority</li>
              <li><Mail size={15} /> support@cyberreport.local</li>
              <li><MapPin size={15} /> Available 24/7 online</li>
            </ul>
          </div>
        </div>
        <div className="cy-footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2 small cy-muted">
          <span>© {new Date().getFullYear()} CyberReport. All rights reserved.</span>
          <span>Reporting platform, not a substitute for emergency services.</span>
        </div>
      </Container>
    </footer>
  );
}
