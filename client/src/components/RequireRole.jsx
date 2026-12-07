import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) {
    return (
      <section className="center empty-state">
        <h1>Access denied</h1>
        <p className="muted">This page is only for {role === "admin" ? "administrators" : "shoppers"}.</p>
      </section>
    );
  }
  return children;
}
