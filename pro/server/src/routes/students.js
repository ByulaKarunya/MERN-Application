const express = require("express");
const { initDatabase, all, get, run } = require("../lib/db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

// Student: get own profile (place BEFORE any "/:id" routes)
router.get("/me", async (req, res) => {
  try {
    await initDatabase();
    if (req.user.role === "admin")
      return res.status(400).json({ error: "Not applicable for admin" });
    const student = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE user_id = ?",
      [req.user.id]
    );
    if (!student) return res.status(404).json({ error: "Not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Student: update own profile (place BEFORE any "/:id" routes)
router.put("/me", async (req, res) => {
  const { name, email, course } = req.body;
  try {
    await initDatabase();
    if (req.user.role === "admin")
      return res.status(400).json({ error: "Not applicable for admin" });
    const existing = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE user_id = ?",
      [req.user.id]
    );
    if (!existing) return res.status(404).json({ error: "Not found" });
    await run(
      require("../lib/db").db,
      "UPDATE students SET name = ?, email = ?, course = ? WHERE user_id = ?",
      [
        name ?? existing.name,
        email ?? existing.email,
        course ?? existing.course,
        req.user.id,
      ]
    );
    // keep users table in sync for name/email
    await run(
      require("../lib/db").db,
      "UPDATE users SET name = ?, email = ? WHERE id = ?",
      [name ?? existing.name, email ?? existing.email, req.user.id]
    );
    const updated = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE user_id = ?",
      [req.user.id]
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: list students (with simple pagination)
router.get("/", requireRole("admin"), async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page || "1", 10));
  const pageSize = Math.min(
    50,
    Math.max(1, parseInt(req.query.pageSize || "10", 10))
  );
  const offset = (page - 1) * pageSize;
  try {
    await initDatabase();
    const rows = await all(
      require("../lib/db").db,
      "SELECT * FROM students ORDER BY id DESC LIMIT ? OFFSET ?",
      [pageSize, offset]
    );
    res.json({ data: rows, page, pageSize });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: create student (creates user + student)
router.post("/", requireRole("admin"), async (req, res) => {
  const { name, email, course, enrollment_date } = req.body;
  if (!name || !email || !course)
    return res.status(400).json({ error: "Missing fields" });
  try {
    await initDatabase();
    // Create user with random password
    const bcrypt = require("bcrypt");
    const passwordHash = await bcrypt.hash("password123", 10);
    const { id: userId } = await run(
      require("../lib/db").db,
      "INSERT INTO users (name, email, password_hash, role, is_verified) VALUES (?,?,?,?,1)",
      [name, email, passwordHash, "student"]
    );
    const { id } = await run(
      require("../lib/db").db,
      "INSERT INTO students (user_id, name, email, course, enrollment_date) VALUES (?,?,?,?,?)",
      [userId, name, email, course, enrollment_date || new Date().toISOString()]
    );
    const student = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE id = ?",
      [id]
    );
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: update student
router.put("/:id", requireRole("admin"), async (req, res) => {
  const { id } = req.params;
  const { name, email, course, enrollment_date } = req.body;
  try {
    await initDatabase();
    const existing = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE id = ?",
      [id]
    );
    if (!existing) return res.status(404).json({ error: "Not found" });
    await run(
      require("../lib/db").db,
      "UPDATE students SET name = ?, email = ?, course = ?, enrollment_date = ? WHERE id = ?",
      [
        name ?? existing.name,
        email ?? existing.email,
        course ?? existing.course,
        enrollment_date ?? existing.enrollment_date,
        id,
      ]
    );
    const updated = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE id = ?",
      [id]
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Admin: delete student (also deletes user via FK cascade)
router.delete("/:id", requireRole("admin"), async (req, res) => {
  const { id } = req.params;
  try {
    await initDatabase();
    const existing = await get(
      require("../lib/db").db,
      "SELECT * FROM students WHERE id = ?",
      [id]
    );
    if (!existing) return res.status(404).json({ error: "Not found" });
    await run(require("../lib/db").db, "DELETE FROM users WHERE id = ?", [
      existing.user_id,
    ]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
