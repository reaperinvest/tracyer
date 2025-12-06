const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// GET active notes (Phase 2)
app.get('/api/notes', (req, res) => {
  // Only fetch notes that are NOT deleted
  const sql = 'SELECT * FROM notes WHERE is_deleted = 0 OR is_deleted IS NULL ORDER BY created_at DESC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      data: rows
    });
  });
});

// GET deleted notes (Phase 3.1)
app.get('/api/notes/deleted', (req, res) => {
  const sql = 'SELECT * FROM notes WHERE is_deleted = 1 ORDER BY deleted_at DESC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      data: rows
    });
  });
});

// CREATE a note
app.post('/api/notes', (req, res) => {
  const { title, content } = req.body;
  const sql = 'INSERT INTO notes (title, content, is_deleted) VALUES (?, ?, 0)';
  const params = [title, content];
  
  db.run(sql, params, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      data: {
        id: this.lastID,
        title,
        content,
        is_deleted: 0
      }
    });
  });
});

// Soft DELETE a note (Phase 2)
app.delete('/api/notes/:id', (req, res) => {
  const sql = 'UPDATE notes SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP WHERE id = ?';
  db.run(sql, req.params.id, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      message: 'Note moved to trash',
      changes: this.changes
    });
  });
});

// RESTORE a note (Phase 3.2)
app.post('/api/notes/:id/restore', (req, res) => {
  const sql = 'UPDATE notes SET is_deleted = 0, deleted_at = NULL WHERE id = ?';
  db.run(sql, req.params.id, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      message: 'Note restored successfully',
      data: { id: req.params.id, is_deleted: 0 }
    });
  });
});

// PERMANENT DELETE (Phase 3.3)
app.delete('/api/notes/:id/permanent', (req, res) => {
  const sql = 'DELETE FROM notes WHERE id = ?';
  db.run(sql, req.params.id, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      success: true,
      message: 'Note permanently deleted',
      changes: this.changes
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
