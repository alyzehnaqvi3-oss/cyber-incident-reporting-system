import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Logo({ to = "/", compact = false }) {
  return (
    <Link to={to} className="cy-logo text-decoration-none">
      <span className="cy-logo-mark"><ShieldCheck size={20} strokeWidth={2.3} /></span>
      {!compact && (
        <span className="cy-logo-text">
          Cyber<span>Report</span>
          <small>Incident Reporting System</small>
        </span>
      )}
    </Link>
  );
}
