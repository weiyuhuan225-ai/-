const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const { getDb } = require('../db');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: config.UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Get all programs (public)
router.get('/', (req, res) => {
  const programs = getDb().prepare('SELECT * FROM programs ORDER BY sort_order, id').all();
  const stmt = getDb().prepare('SELECT COUNT(*) as count FROM votes WHERE program_id = ?');
  const result = programs.map((p) => ({ ...p, vote_count: stmt.get(p.id).count }));
  res.json(result);
});

// Create program (admin)
router.post('/', adminAuth, upload.single('image'), (req, res) => {
  const { name, performer, description, sort_order } = req.body;
  if (!name) return res.status(400).json({ error: '节目名称不能为空' });

  const imageUrl = req.file ? '/uploads/' + req.file.filename : '';
  const result = getDb()
    .prepare('INSERT INTO programs (name, performer, description, image_url, sort_order) VALUES (?,?,?,?,?)')
    .run(name, performer || '', description || '', imageUrl, sort_order || 0);

  const program = getDb().prepare('SELECT * FROM programs WHERE id = ?').get(result.lastInsertRowid);
  res.json(program);
});

// Update program (admin)
router.put('/:id', adminAuth, upload.single('image'), (req, res) => {
  const { id } = req.params;
  const { name, performer, description, sort_order, status } = req.body;
  const existing = getDb().prepare('SELECT * FROM programs WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: '节目不存在' });

  const imageUrl = req.file ? '/uploads/' + req.file.filename : existing.image_url;

  getDb().prepare(
    'UPDATE programs SET name=?, performer=?, description=?, image_url=?, sort_order=?, status=? WHERE id=?'
  ).run(name || existing.name, performer || existing.performer, description || existing.description,
    imageUrl, sort_order ?? existing.sort_order, status || existing.status, id);

  const updated = getDb().prepare('SELECT * FROM programs WHERE id = ?').get(id);
  res.json(updated);
});

// Delete program (admin)
router.delete('/:id', adminAuth, (req, res) => {
  const { id } = req.params;
  getDb().prepare('DELETE FROM votes WHERE program_id = ?').run(id);
  getDb().prepare('DELETE FROM programs WHERE id = ?').run(id);
  res.json({ success: true });
});

// Set program status (admin) - open/close voting
router.patch('/:id/status', adminAuth, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['pending', 'active', 'closed'].includes(status)) {
    return res.status(400).json({ error: '无效状态' });
  }
  getDb().prepare('UPDATE programs SET status = ? WHERE id = ?').run(status, id);
  res.json({ success: true, status });
});

module.exports = router;
