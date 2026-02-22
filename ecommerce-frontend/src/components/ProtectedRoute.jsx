// src/routes/ProtectedRoute.jsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Send them to /auth and remember where they were going
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
