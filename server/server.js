const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connect to SQLite database
const db = new sqlite3.Database("./server/database/freelancer.db");

// Create tables if not exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
});

// ✅ Register user
app.post("/api/register", async (req, res) => {
  const { username, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  db.run(
    "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
    [username, email, hashed],
    function (err) {
      if (err) return res.status(400).json({ error: "Email already in use" });
      res.json({ message: "User registered!", id: this.lastID });
    }
  );
});

// ✅ Login user
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: "Invalid email or password" });

    res.json({ message: "Login successful", userId: user.id, role: user.role });
  });
});

// ✅ Add listing
app.post("/api/listings", (req, res) => {
  const { userId, title, description } = req.body;
  db.run(
    "INSERT INTO listings (user_id, title, description) VALUES (?, ?, ?)",
    [userId, title, description],
    function (err) {
      if (err) return res.status(400).json({ error: err.message });
      res.json({ message: "Listing added!", id: this.lastID });
    }
  );
});

// ✅ Get listings
app.get("/api/listings", (req, res) => {
  db.all("SELECT * FROM listings", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ✅ Delete listing (only by owner)
app.delete("/api/listings/:id", (req, res) => {
  const { userId } = req.body; // must pass userId from frontend
  const listingId = req.params.id;

  db.run(
    "DELETE FROM listings WHERE id = ? AND user_id = ?",
    [listingId, userId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(403).json({ error: "Not allowed" });
      res.json({ message: "Listing deleted!" });
    }
  );
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
