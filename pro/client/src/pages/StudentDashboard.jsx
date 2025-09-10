import { useEffect, useState } from "react";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", course: "" });
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "" });
  const [msg, setMsg] = useState("");

  async function load() {
    const { data } = await api.get("/students/me");
    setProfile(data);
    setForm({ name: data.name, email: data.email, course: data.course });
  }

  useEffect(() => {
    load();
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    await api.put("/students/me", form);
    setMsg("Profile updated");
    load();
  }

  async function changePassword(e) {
    e.preventDefault();
    await api.post("/auth/change-password", pwd);
    setPwd({ currentPassword: "", newPassword: "" });
    setMsg("Password changed");
  }

  if (!profile) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <header className="header">
        <div className="row-between header-inner">
          <div className="brand">
            <span className="brand-dot" /> MERN Academy
          </div>
          <div className="row">
            <span className="badge">Student</span>
            <span style={{ opacity: 0.8 }}>
              {user?.name} ({user?.email})
            </span>
            <button className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="spacer" />

      {msg && (
        <p className="card" style={{ color: "#22c55e" }}>
          {msg}
        </p>
      )}

      <div className="card">
        <h3>My Profile</h3>
        <form onSubmit={saveProfile} className="form">
          <div className="field">
            <label className="label">Name</label>
            <input
              className="input"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="label">Email</label>
            <input
              className="input"
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="label">Course</label>
            <input
              className="input"
              placeholder="Course"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
            />
          </div>
          <button className="btn" type="submit">
            Save
          </button>
        </form>
      </div>

      <div className="spacer" />

      <div className="card">
        <h3>Change Password</h3>
        <form onSubmit={changePassword} className="form">
          <div className="field">
            <label className="label">Current Password</label>
            <input
              className="input"
              placeholder="Current Password"
              type="password"
              value={pwd.currentPassword}
              onChange={(e) =>
                setPwd({ ...pwd, currentPassword: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label className="label">New Password</label>
            <input
              className="input"
              placeholder="New Password"
              type="password"
              value={pwd.newPassword}
              onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
            />
          </div>
          <button className="btn" type="submit">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
