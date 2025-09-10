const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const { initDatabase } = require("./lib/db");
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/students");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

const APP_URL = process.env.APP_URL || "http://localhost:5173";
app.use(cors({ origin: APP_URL, credentials: true }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);

const PORT = process.env.PORT || 4000;

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Failed to initialize database", err);
    process.exit(1);
  });
