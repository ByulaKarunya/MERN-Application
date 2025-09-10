import { useEffect, useState } from "react";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
    enrollment_date: "",
  });
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const { data } = await api.get("/students");
    setStudents(data.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function createStudent(e) {
    e.preventDefault();
    await api.post("/students", form);
    setForm({ name: "", email: "", course: "", enrollment_date: "" });
    load();
  }

  async function updateStudent(id, payload) {
    await api.put(`/students/${id}`, payload);
    load();
  }

  async function deleteStudent(id) {
    await api.delete(`/students/${id}`);
    load();
  }

  return (
    <div className="container">
      <header className="header">
        <div className="row-between header-inner">
          <div className="brand">
            <span className="brand-dot" /> MERN Academy
          </div>
          <div className="row">
            <span className="badge">Admin</span>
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

      <div className="card">
        <h3>Create Student</h3>
        <form onSubmit={createStudent} className="form-grid">
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Course"
            value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Enrollment Date (YYYY-MM-DD)"
            value={form.enrollment_date}
            onChange={(e) =>
              setForm({ ...form, enrollment_date: e.target.value })
            }
          />
          <button className="btn" type="submit">
            Add
          </button>
        </form>
      </div>

      <div className="spacer" />

      <div className="card">
        <h3>Students</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Course</th>
              <th>Enrollment Date</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>
                  {editingId === s.id ? (
                    <input
                      className="input"
                      defaultValue={s.name}
                      onBlur={(e) =>
                        updateStudent(s.id, { name: e.target.value })
                      }
                    />
                  ) : (
                    s.name
                  )}
                </td>
                <td>
                  {editingId === s.id ? (
                    <input
                      className="input"
                      defaultValue={s.email}
                      onBlur={(e) =>
                        updateStudent(s.id, { email: e.target.value })
                      }
                    />
                  ) : (
                    s.email
                  )}
                </td>
                <td>
                  {editingId === s.id ? (
                    <input
                      className="input"
                      defaultValue={s.course}
                      onBlur={(e) =>
                        updateStudent(s.id, { course: e.target.value })
                      }
                    />
                  ) : (
                    s.course
                  )}
                </td>
                <td>
                  {editingId === s.id ? (
                    <input
                      className="input"
                      defaultValue={s.enrollment_date}
                      onBlur={(e) =>
                        updateStudent(s.id, { enrollment_date: e.target.value })
                      }
                    />
                  ) : (
                    s.enrollment_date
                  )}
                </td>
                <td style={{ textAlign: "right" }}>
                  <button
                    className="btn btn-secondary"
                    onClick={() =>
                      setEditingId(editingId === s.id ? null : s.id)
                    }
                  >
                    {editingId === s.id ? "Done" : "Edit"}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => deleteStudent(s.id)}
                    style={{ marginLeft: 8 }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
