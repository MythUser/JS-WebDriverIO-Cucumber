// src/routes/AdminRoute.jsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }
  if (user.role !== "admin") {
    // Not an admin → you can send them to a 403 page or home
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
