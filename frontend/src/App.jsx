import { Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// layouts and route guards
import PublicLayout from "./components/layout/PublicLayout";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import GuestRoute from "./components/auth/GuestRoute";

// public pages
import Home from "./pages/public/Home";
import Awareness from "./pages/public/Awareness";
import NotFound from "./pages/public/NotFound";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// user pages
import UserDashboard from "./pages/user/UserDashboard";
import NewReport from "./pages/user/NewReport";
import MyReports from "./pages/user/MyReports";

// admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageReports from "./pages/admin/ManageReports";
import Users from "./pages/admin/Users";

// pages used by both user and admin
import ReportDetail from "./pages/shared/ReportDetail";
import TrackReport from "./pages/shared/TrackReport";
import Notifications from "./pages/shared/Notifications";
import Profile from "./pages/shared/Profile";

// same url, different page for admin and user
function ByRole({ user, admin }) {
  const { isAdmin } = useAuth();
  return isAdmin ? admin : user;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/awareness" element={<Awareness />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<ByRole user={<UserDashboard />} admin={<AdminDashboard />} />} />
          <Route path="/reports" element={<ByRole user={<MyReports />} admin={<ManageReports />} />} />
          <Route path="/reports/:id" element={<ReportDetail />} />
          <Route path="/track" element={<TrackReport />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<ProtectedRoute role="user" />}>
            <Route path="/reports/new" element={<NewReport />} />
          </Route>
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/users" element={<Users />} />
          </Route>
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
