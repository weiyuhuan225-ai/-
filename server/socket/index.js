const { getDb } = require('../db');

function getRankings() {
  return getDb()
    .prepare(
      `SELECT p.id, p.name, p.performer, p.description, p.image_url, p.status,
              COUNT(v.id) as vote_count
       FROM programs p
       LEFT JOIN votes v ON p.id = v.program_id
       GROUP BY p.id
       ORDER BY vote_count DESC, p.sort_order ASC`
    )
    .all();
}

function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Send current rankings on connect
    socket.emit('rankings', getRankings());

    // Admin can send ranking refresh
    socket.on('refresh_rankings', () => {
      io.emit('rankings', getRankings());
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
}

module.exports = { setupSocket, getRankings };
