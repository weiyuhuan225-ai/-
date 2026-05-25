import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import RankingList from '../components/RankingList';
import { api } from '../utils/api';

export default function ScreenPage() {
  const [rankings, setRankings] = useState([]);

  useEffect(() => {
    api.getPrograms().then((data) => {
      const sorted = [...data].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
      setRankings(sorted);
    });

    const socket = io();
    socket.on('rankings', (data) => setRankings(data));

    const int = setInterval(async () => {
      try {
        const res = await api.rankings();
        setRankings(res.rankings);
      } catch {}
    }, 5000);

    return () => { socket.disconnect(); clearInterval(int); };
  }, []);

  const totalVotes = rankings.reduce((sum, r) => sum + (r.vote_count || 0), 0);

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: 4, marginBottom: 8 }}>
          现场投票排行榜
        </h1>
        <p style={{ color: '#aaa', fontSize: 14 }}>
          实时更新 · 总票数：<span style={{ color: '#e94560', fontWeight: 700 }}>{totalVotes}</span>
        </p>
      </div>

      <RankingList rankings={rankings} />

      {/* Full ranking table */}
      {rankings.length > 10 && (
        <div style={{ marginTop: 24, background: '#1a1a2e', borderRadius: 14, padding: '16px 20px' }}>
          <h3 style={{ fontSize: 15, color: '#aaa', marginBottom: 12 }}>完整排名</h3>
          {rankings.slice(10).map((p, i) => (
            <div key={p.id} style={{
              display: 'flex', justifyContent: 'space-between', padding: '8px 0',
              borderBottom: i < rankings.length - 11 ? '1px solid #222' : 'none',
            }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <span style={{ color: '#666', width: 28 }}>{i + 11}</span>
                <span>{p.name}</span>
              </div>
              <span style={{ color: '#888' }}>{p.vote_count} 票</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
