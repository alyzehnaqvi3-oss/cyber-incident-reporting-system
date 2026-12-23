import { Link, NavLink } from "react-router-dom";
import {
  Bell, BookOpen, ClipboardList, FilePlus2, Home, LayoutDashboard, LogOut, Search, ShieldAlert, UserRound, Users
} from "lucide-react";
import Logo from "../common/Logo";
import { initials } from "../../utils/format";

const userLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/reports/new", label: "Report incident", icon: FilePlus2 },
  { to: "/reports", label: "My reports", icon: ClipboardList, end: true },
  { to: "/track", label: "Track report", icon: Search },
  { to: "/notifications", label: "Notifications", icon: Bell, badge: true }
];

const adminLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/reports", label: "Manage reports", icon: ClipboardList, end: true },
  { to: "/users", label: "Users", icon: Users },
  { to: "/track", label: "Find by tracking ID", icon: Search },
  { to: "/notifications", label: "Notifications", icon: Bell, badge: true }
];

const linkClass = ({ isActive }) => `cy-side-link ${isActive ? "active" : ""}`;

export default function Sidebar({ user, unread, onLogout, onNavigate }) {
  const links = user.role === "admin" ? adminLinks : userLinks;

  return (
    <div className="cy-sidebar-inner d-flex flex-column h-100">
      <div className="px-3 pt-4 pb-3">
        <Logo to="/dashboard" />
      </div>

      <div className="px-3">
        <div className="cy-side-section">{user.role === "admin" ? "Administration" : "Workspace"}</div>
      </div>

      <nav className="cy-side-nav px-2 flex-grow-1">
        {links.map(link => (
          <NavLink key={link.to} to={link.to} end={link.end} onClick={onNavigate} className={linkClass}>
            <link.icon size={18} />
            <span>{link.label}</span>
            {link.badge && unread > 0 && <span className="cy-side-badge">{unread > 99 ? "99+" : unread}</span>}
          </NavLink>
        ))}

        <div className="cy-side-section mt-4 px-2">Resources</div>
        <NavLink to="/profile" onClick={onNavigate} className={linkClass}>
          <UserRound size={18} /><span>My profile</span>
        </NavLink>
        <Link to="/awareness" onClick={onNavigate} className="cy-side-link"><BookOpen size={18} /><span>Cyber safety</span></Link>
        <Link to="/" onClick={onNavigate} className="cy-side-link"><Home size={18} /><span>Public website</span></Link>
      </nav>

      {user.role !== "admin" && (
        <div className="cy-side-help mx-3 mb-3">
          <ShieldAlert size={18} />
          <div>
            <strong>Under attack right now?</strong>
            <small>Change passwords, inform your bank, then report the incident here.</small>
          </div>
        </div>
      )}

      <div className="cy-side-user d-flex align-items-center gap-2 p-3">
        <span className="cy-avatar">{initials(user.name)}</span>
        <div className="flex-grow-1 overflow-hidden">
          <div className="small fw-semibold text-truncate">{user.name}</div>
          <small className="cy-muted text-truncate d-block">{user.role === "admin" ? "Administrator" : user.email}</small>
        </div>
        <button className="btn btn-sm cy-icon-btn" onClick={onLogout} title="Sign out" aria-label="Sign out">
          <LogOut size={17} />
        </button>
      </div>
    </div>
  );
}
