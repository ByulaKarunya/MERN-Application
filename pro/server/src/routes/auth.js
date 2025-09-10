const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { initDatabase, get, run } = require("../lib/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

router.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "Missing fields" });
  const userRole = role === "admin" ? "admin" : "student";
  try {
    await initDatabase();
    const existing = await get(
      global.db || require("../lib/db").db,
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (existing)
      return res.status(409).json({ error: "Email already in use" });
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await run(
      require("../lib/db").db,
      "INSERT INTO users (name, email, password_hash, role, is_verified) VALUES (?,?,?,?,1)",
      [name, email, passwordHash, userRole]
    );
    const user = { id: result.id, name, email, role: userRole };
    if (userRole === "student") {
      await run(
        require("../lib/db").db,
        'INSERT INTO students (user_id, name, email, course, enrollment_date) VALUES (?,?,?,?, datetime("now"))',
        [result.id, name, email, "MERN Bootcamp"]
      );
    }
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Missing fields" });
  try {
    await initDatabase();
    const user = await get(
      require("../lib/db").db,
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    if (!user.is_verified)
      return res.status(403).json({ error: "Email not verified" });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    await initDatabase();
    const user = await get(
      require("../lib/db").db,
      "SELECT id, name, email, role, is_verified FROM users WHERE id = ?",
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: "Not found" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ error: "Missing fields" });
  try {
    await initDatabase();
    const user = await get(
      require("../lib/db").db,
      "SELECT * FROM users WHERE id = ?",
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: "Not found" });
    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid current password" });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await run(
      require("../lib/db").db,
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [passwordHash, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
