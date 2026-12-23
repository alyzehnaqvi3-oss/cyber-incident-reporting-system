import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import { Bell, FilePlus2, LogOut, Menu, Search, UserRound } from "lucide-react";
import Logo from "../common/Logo";
import NotificationBell from "./NotificationBell";
import { initials } from "../../utils/format";

export default function Topbar({ user, notifications, unread, reloadNotifications, onMenuClick, onLogout }) {
  const navigate = useNavigate();
  const [trackingId, setTrackingId] = useState("");

  const handleSearch = e => {
    e.preventDefault();
    const id = trackingId.trim();
    if (!id) return;
    navigate(`/track?id=${encodeURIComponent(id)}`);
    setTrackingId("");
  };

  return (
    <header className="cy-topbar d-flex align-items-center gap-3">
      <button className="btn cy-icon-btn d-lg-none" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <div className="d-lg-none"><Logo to="/dashboard" compact /></div>

      <form className="cy-top-search d-none d-md-flex" onSubmit={handleSearch}>
        <Search size={16} />
        <input
          value={trackingId}
          onChange={e => setTrackingId(e.target.value)}
          placeholder="Search by tracking ID, e.g. CIR-20261221-A1B2C3"
          aria-label="Search by tracking ID"
        />
      </form>

      <div className="ms-auto d-flex align-items-center gap-2">
        {user.role !== "admin" && (
          <Link to="/reports/new" className="btn btn-primary cy-btn btn-sm d-none d-sm-inline-flex">
            <FilePlus2 size={15} /> New report
          </Link>
        )}

        <NotificationBell notifications={notifications} unread={unread} reload={reloadNotifications} />

        <Dropdown align="end">
          <Dropdown.Toggle as="button" className="btn cy-user-toggle d-flex align-items-center gap-2 cy-no-caret">
            <span className="cy-avatar sm">{initials(user.name)}</span>
            <span className="d-none d-xl-inline small fw-medium">{user.name.split(" ")[0]}</span>
          </Dropdown.Toggle>
          <Dropdown.Menu className="cy-dropdown">
            <div className="px-3 py-2">
              <div className="fw-semibold small">{user.name}</div>
              <small className="cy-muted">{user.email}</small>
            </div>
            <Dropdown.Divider />
            <Dropdown.Item as={Link} to="/profile"><UserRound size={15} className="me-2" />My profile</Dropdown.Item>
            <Dropdown.Item as={Link} to="/notifications"><Bell size={15} className="me-2" />Notifications</Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item onClick={onLogout} className="text-danger"><LogOut size={15} className="me-2" />Sign out</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </header>
  );
}
