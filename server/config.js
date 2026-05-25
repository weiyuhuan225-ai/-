const path = require('path');

module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'vote-app-secret-key-change-in-production',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin123',
  DB_PATH: path.join(__dirname, 'vote.db'),
  UPLOAD_DIR: path.join(__dirname, '..', 'client', 'public', 'uploads'),
};
