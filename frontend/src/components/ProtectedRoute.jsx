import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  requireEditor = false,
}) {
  const { user, loading, isAdmin, canEditAny } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <section className="section section--white">
        <div className="container">
          <p className="loading-text">Verifying session…</p>
        </div>
      </section>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="section section--tint">
        <div className="container">
          <div className="panel-card access-denied">
            <span className="eyebrow">ACCESS DENIED</span>
            <h2>Admin access required</h2>
            <p>
              Only <strong>admin</strong> and <strong>superadmin</strong>{" "}
              accounts can access the Admin Panel.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (requireEditor && !canEditAny) {
    return (
      <section className="section section--tint">
        <div className="container">
          <div className="panel-card access-denied">
            <span className="eyebrow">ACCESS DENIED</span>
            <h2>No editing permissions assigned</h2>
            <p>
              Ask a branch administrator to grant your email section edit
              permissions in the Admin Panel.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
