const express = require('express');
const Database = require('better-sqlite3');

const app = express();
app.use(express.json());

const db = new Database(':memory:');

db.exec(`
  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user'
  );

  INSERT INTO users (username, password, role) VALUES
    ('admin', 'supersecret123', 'admin'),
    ('alice', 'alice_pass', 'user'),
    ('bob',   'bob_pass',   'user');
`);

app.get('/users/search', (req, res) => {
  const { username } = req.query;

  const query = `SELECT id, username, role FROM users WHERE username = '${username}'`;

  try {
    const rows = db.prepare(query).all();
    res.json({ results: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}' --`;

  try {
    const user = db.prepare(query).get();
    if (user) {
      res.json({ success: true, message: `Welcome, ${user.username}!`, role: user.role });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/users', (req, res) => {
  const rows = db.prepare('SELECT id, username, role FROM users').all();
  res.json(rows);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
