const express = require('express');
const sqlite3 = require('sqlite3');
const cors = require('cors');

const app = express();
const db = new sqlite3.Database('./finance.db');

app.use(cors());
app.use(express.json());

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    description TEXT,
    amount REAL,
    date TEXT
  )`);
});

app.post('/sync', (req, res) => {
  const { expenses } = req.body;
  const stmt = db.prepare('INSERT OR IGNORE INTO expenses (id, description, amount, date) VALUES (?, ?, ?, ?)');

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    
    expenses.forEach(exp => {
      stmt.run(exp.id, exp.description, exp.amount, exp.date);
    });
    
    db.run('COMMIT', (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, syncedCount: expenses.length });
    });
  });
  
  stmt.finalize();
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Servidor local rodando na porta 3000');
});