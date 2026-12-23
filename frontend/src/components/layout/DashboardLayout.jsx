import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Offcanvas } from "react-bootstrap";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

// layout for logged in pages: sidebar on the left, topbar and page content on the right
export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const { data } = await api.get("/notifications?limit=8");
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch {
      // ignore, we try again on the next interval
    }
  }, []);

  // check for new notifications every 30 seconds
  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    window.addEventListener("cir:notifications-changed", loadNotifications);
    return () => {
      clearInterval(timer);
      window.removeEventListener("cir:notifications-changed", loadNotifications);
    };
  }, [loadNotifications]);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadNotifications();
  }, [pathname, loadNotifications]);

  const handleLogout = () => {
    logout();
    toast("You have been signed out.", "info");
    navigate("/login");
  };

  return (
    <div className="cy-app">
      <aside className="cy-sidebar d-none d-lg-block">
        <Sidebar user={user} unread={unread} onLogout={handleLogout} />
      </aside>

      {/* mobile sidebar */}
      <Offcanvas show={menuOpen} onHide={() => setMenuOpen(false)} className="cy-sidebar cy-offcanvas">
        <Sidebar user={user} unread={unread} onLogout={handleLogout} onNavigate={() => setMenuOpen(false)} />
      </Offcanvas>

      <div className="cy-main">
        <Topbar
          user={user}
          notifications={notifications}
          unread={unread}
          reloadNotifications={loadNotifications}
          onMenuClick={() => setMenuOpen(true)}
          onLogout={handleLogout}
        />
        <main className="cy-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
