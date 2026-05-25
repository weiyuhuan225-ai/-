const jwt = require('jsonwebtoken');
const config = require('../config');

function userAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: '请先登录' });

  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, config.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: '登录已过期，请重新登录' });
  }
}

function adminAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: '需要管理员密码' });

  try {
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, config.JWT_SECRET);
    if (payload.role !== 'admin') throw new Error();
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: '管理员验证失败' });
  }
}

module.exports = { userAuth, adminAuth };
