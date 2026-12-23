import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "../common/Loader";

// login and register pages: if already logged in, go to the dashboard
export default function GuestRoute() {
  const { user, ready } = useAuth();

  if (!ready) return <Loader full />;
  if (user) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
