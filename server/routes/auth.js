const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const { getDb } = require('../db');

const router = express.Router();

function ipHash(ip) {
  return crypto.createHash('md5').update(ip || 'unknown').digest('hex').slice(0, 8);
}

// Guest login
router.post('/login', (req, res) => {
  const { nickname } = req.body;
  if (!nickname || !nickname.trim()) {
    return res.status(400).json({ error: '请输入昵称' });
  }

  const name = nickname.trim();
  const hash = ipHash(req.ip);
  const userId = uuidv4();

  getDb().prepare('INSERT INTO users (id, nickname, ip_hash) VALUES (?, ?, ?)').run(userId, name, hash);

  const token = jwt.sign({ id: userId, nickname: name, role: 'user' }, config.JWT_SECRET, { expiresIn: '8h' });

  res.json({ token, user: { id: userId, nickname: name } });
});

// Admin login
router.post('/admin', (req, res) => {
  const { password } = req.body;
  if (password !== config.ADMIN_PASSWORD) {
    return res.status(403).json({ error: '密码错误' });
  }

  const token = jwt.sign({ id: 'admin', nickname: '管理员', role: 'admin' }, config.JWT_SECRET, { expiresIn: '12h' });

  res.json({ token, user: { id: 'admin', nickname: '管理员' } });
});

// Verify token
router.get('/me', (req, res) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: '未登录' });

  try {
    const token = header.split(' ')[1];
    const user = jwt.verify(token, config.JWT_SECRET);
    res.json({ user });
  } catch {
    res.status(401).json({ error: '登录已过期' });
  }
});

module.exports = router;
