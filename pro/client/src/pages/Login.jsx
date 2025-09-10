import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../store/auth";

export default function Login() {
  const navigate = useNavigate();
  const { user, login, fetchMe, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) fetchMe().catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === "admin") navigate("/admin");
    if (user?.role === "student") navigate("/student");
  }, [user]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError("Invalid credentials");
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card">
        <div className="brand">
          <span className="brand-dot" /> MERN Academy
        </div>
        <p className="kicker">Welcome back</p>
        <h2 className="title">Sign in</h2>
        <p className="subtitle">Use your email and password to continue.</p>

        <form onSubmit={onSubmit} className="form">
          <div className="field">
            <label className="label">Email</label>
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </div>
          <div className="field">
            <label className="label">Password</label>
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </div>
          {error && <p style={{ color: "#ef4444", margin: 0 }}>{error}</p>}
          <button className="btn" disabled={loading} type="submit">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="spacer" />
        <p className="subtitle">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
