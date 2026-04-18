const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

const db = new sqlite3.Database("./database.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      title TEXT,
      completed INTEGER DEFAULT 0
    )
  `);
});

app.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  db.run(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, password],
    function (err) {
      if (err) {
        return res.status(400).json({ message: "User already exists" });
      }
      res.json({ message: "User registered successfully" });
    }
  );
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, user) => {
      if (err) {
        return res.status(500).json({ message: "Server error" });
      }

      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      res.json({ message: "Login successful", userId: user.id });
    }
  );
});

app.get("/tasks/:userId", (req, res) => {
  const userId = req.params.userId;

  db.all("SELECT * FROM tasks WHERE userId = ?", [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Error loading tasks" });
    }
    res.json(rows);
  });
});

app.post("/tasks", (req, res) => {
  const { userId, title } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Task title is required" });
  }

  db.run(
    "INSERT INTO tasks (userId, title) VALUES (?, ?)",
    [userId, title],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Error adding task" });
      }
      res.json({ id: this.lastID, message: "Task added successfully" });
    }
  );
});

app.put("/tasks/:id", (req, res) => {
  const taskId = req.params.id;
  const { completed } = req.body;

  db.run(
    "UPDATE tasks SET completed = ? WHERE id = ?",
    [completed ? 1 : 0, taskId],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Error updating task" });
      }
      res.json({ message: "Task updated successfully" });
    }
  );
});

app.delete("/tasks/:id", (req, res) => {
  const taskId = req.params.id;

  db.run("DELETE FROM tasks WHERE id = ?", [taskId], function (err) {
    if (err) {
      return res.status(500).json({ message: "Error deleting task" });
    }
    res.json({ message: "Task deleted successfully" });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});