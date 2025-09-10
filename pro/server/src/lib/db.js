const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");

const DB_PATH = path.resolve(__dirname, "..", "..", "db", "app.sqlite");

let db;

function run(dbInstance, sql, params = []) {
  return new Promise((resolve, reject) => {
    dbInstance.run(sql, params, function runCallback(err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(dbInstance, sql, params = []) {
  return new Promise((resolve, reject) => {
    dbInstance.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(dbInstance, sql, params = []) {
  return new Promise((resolve, reject) => {
    dbInstance.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function initDatabase() {
  if (db) return db;
  db = new sqlite3.Database(DB_PATH);

  await run(db, `PRAGMA foreign_keys = ON;`);

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','student')),
      is_verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );`
  );

  await run(
    db,
    `CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      course TEXT NOT NULL,
      enrollment_date TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );`
  );

  // Seed default admin if none exists
  const admin = await get(db, "SELECT * FROM users WHERE role = ? LIMIT 1", [
    "admin",
  ]);
  if (!admin) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await run(
      db,
      "INSERT INTO users (name, email, password_hash, role, is_verified) VALUES (?,?,?,?,1)",
      ["Admin", "admin@example.com", passwordHash, "admin"]
    );
  }

  return db;
}

module.exports = {
  initDatabase,
  get db() {
    return db;
  },
  run,
  get,
  all,
};
