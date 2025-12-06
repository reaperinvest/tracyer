const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'notes.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Initial Schema
    db.run(`CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating table', err.message);
      } else {
        // Phase 1: Migration - Add is_deleted and deleted_at
        // Check if columns exist (rudimentary check)
        const checkColumn = "PRAGMA table_info(notes)";
        db.all(checkColumn, [], (err, columns) => {
          if (err) return;
          
          const columnNames = columns.map(c => c.name);
          
          if (!columnNames.includes('is_deleted')) {
            console.log('Migrating: Adding is_deleted column');
            db.run(`ALTER TABLE notes ADD COLUMN is_deleted BOOLEAN DEFAULT 0`);
          }
          
          if (!columnNames.includes('deleted_at')) {
            console.log('Migrating: Adding deleted_at column');
            db.run(`ALTER TABLE notes ADD COLUMN deleted_at DATETIME`);
          }
        });
      }
    });
  }
});

module.exports = db;
