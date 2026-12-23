import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/profile";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async (credential) => {
    setError("");
    setSubmitting(true);
    try {
      await loginWithGoogle(credential);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Google sign-in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="events-page">
      <section className="events-hero auth-section">
        <div
          className="events-hero__orb events-hero__orb--left"
          aria-hidden="true"
        />
        <div
          className="events-hero__orb events-hero__orb--right"
          aria-hidden="true"
        />
        <div className="container auth-container">
          <div className="auth-card">
            <span className="events-hero__pill auth-card__pill">MEMBER ACCESS</span>
            <h1 className="auth-card__title">Sign in to <span>IEEE VSSUT</span></h1>
          <p className="auth-card__subtitle">
            Access your member profile, or open the Editor / Admin Panel if your
            account has assigned permissions.
          </p>

          {error && (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn--primary auth-submit"
              disabled={submitting}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <GoogleSignInButton onCredential={handleGoogle} onError={setError} />

          <p className="auth-card__footer">
            New to the portal?{" "}
            <Link to="/register" state={location.state}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
    </div>
  );
}
