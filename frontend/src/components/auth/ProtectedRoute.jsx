import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "../common/Loader";

// only logged in users can open these routes
// if role is given ("user" or "admin") the user must also have that role
export default function ProtectedRoute({ role }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Loader full text="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
