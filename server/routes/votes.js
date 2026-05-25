const express = require('express');
const { getDb } = require('../db');
const { userAuth } = require('../middleware/auth');

const router = express.Router();

// Cast a vote
router.post('/', userAuth, (req, res) => {
  const { program_id } = req.body;
  const userId = req.user.id;

  if (!program_id) return res.status(400).json({ error: '请指定节目' });

  const program = getDb().prepare('SELECT * FROM programs WHERE id = ?').get(program_id);
  if (!program) return res.status(404).json({ error: '节目不存在' });
  if (program.status !== 'active') return res.status(400).json({ error: '该节目暂未开启投票' });

  const existing = getDb().prepare('SELECT * FROM votes WHERE user_id = ? AND program_id = ?').get(userId, program_id);
  if (existing) return res.status(400).json({ error: '您已经为该节目投过票了' });

  getDb().prepare('INSERT INTO votes (user_id, program_id) VALUES (?, ?)').run(userId, program_id);

  // Get updated count
  const count = getDb().prepare('SELECT COUNT(*) as count FROM votes WHERE program_id = ?').get(program_id).count;

  res.json({ success: true, vote_count: count });
});

// Get user's votes
router.get('/mine', userAuth, (req, res) => {
  const votes = getDb().prepare('SELECT program_id FROM votes WHERE user_id = ?').all(req.user.id);
  res.json(votes.map((v) => v.program_id));
});

// Get all rankings
router.get('/rankings', (req, res) => {
  const rankings = getDb()
    .prepare(
      `SELECT p.id, p.name, p.performer, p.description, p.image_url, p.status,
              COUNT(v.id) as vote_count
       FROM programs p
       LEFT JOIN votes v ON p.id = v.program_id
       GROUP BY p.id
       ORDER BY vote_count DESC, p.sort_order ASC`
    )
    .all();

  const top3 = rankings.slice(0, 3);
  const top4to10 = rankings.slice(3, 10);

  res.json({ rankings, top3, top4to10 });
});

module.exports = router;
