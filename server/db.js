const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'linrgo.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    date TEXT NOT NULL
  )
`);

module.exports = db;
