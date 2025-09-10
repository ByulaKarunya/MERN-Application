import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../store/auth";

export default function Signup() {
  const navigate = useNavigate();
  const { user, signup, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role === "admin") navigate("/admin");
    if (user?.role === "student") navigate("/student");
  }, [user]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await signup(name, email, password, role);
    } catch (err) {
      setError("Could not sign up");
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card">
        <div className="brand">
          <span className="brand-dot" /> MERN Academy
        </div>
        <p className="kicker">Create your account</p>
        <h2 className="title">Sign up</h2>
        <p className="subtitle">Start your journey with role-based access.</p>

        <form onSubmit={onSubmit} className="form">
          <div className="field">
            <label className="label">Name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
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
          <div className="field">
            <label className="label">Role</label>
            <select
              className="input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {error && <p style={{ color: "#ef4444", margin: 0 }}>{error}</p>}
          <button className="btn" disabled={loading} type="submit">
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <div className="spacer" />
        <p className="subtitle">
          Already have an account? <Link to="/">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
