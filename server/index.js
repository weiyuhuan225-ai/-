const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const { init } = require('./db');
const { setupSocket } = require('./socket');
const authRoutes = require('./routes/auth');
const programsRoutes = require('./routes/programs');
const votesRoutes = require('./routes/votes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Trust proxy for correct IP
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads dir
fs.mkdirSync(config.UPLOAD_DIR, { recursive: true });
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
app.use('/uploads', express.static(config.UPLOAD_DIR));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/programs', programsRoutes);
app.use('/api/votes', votesRoutes);

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});

// Init database then start server
init().then(() => {
  setupSocket(io);
  server.listen(config.PORT, () => {
    console.log(`Server running on http://localhost:${config.PORT}`);
  });
}).catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
