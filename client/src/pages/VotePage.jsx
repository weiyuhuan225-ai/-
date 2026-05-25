import React, { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import LoginGate from '../components/LoginGate';
import ProgramCard from '../components/ProgramCard';
import { api } from '../utils/api';

export default function VotePage() {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });
  const [programs, setPrograms] = useState([]);
  const [myVotes, setMyVotes] = useState([]);
  const [message, setMessage] = useState('');

  const loadPrograms = useCallback(async () => {
    try {
      const data = await api.getPrograms();
      setPrograms(data);
    } catch {}
  }, []);

  const loadMyVotes = useCallback(async () => {
    try {
      const data = await api.myVotes();
      setMyVotes(data);
    } catch {}
  }, []);

  useEffect(() => {
    if (!user) return;
    loadPrograms();
    loadMyVotes();

    const socket = io();
    socket.on('rankings', (data) => {
      setPrograms((prev) =>
        prev.map((p) => {
          const r = data.find((d) => d.id === p.id);
          return r ? { ...p, vote_count: r.vote_count, status: r.status } : p;
        })
      );
    });

    // Refresh every 10s as fallback
    const int = setInterval(loadPrograms, 10000);
    return () => { socket.disconnect(); clearInterval(int); };
  }, [user, loadPrograms, loadMyVotes]);

  const handleVote = async (programId) => {
    try {
      const res = await api.vote(programId);
      setMyVotes((prev) => [...prev, programId]);
      setPrograms((prev) =>
        prev.map((p) => (p.id === programId ? { ...p, vote_count: res.vote_count } : p))
      );
      setMessage('投票成功！');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage(err.message);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleLogin = (u) => {
    setUser(u);
    localStorage.setItem('user', JSON.stringify(u));
  };

  if (!user) return <LoginGate onLogin={handleLogin} />;

  const activeProgram = programs.find((p) => p.status === 'active');

  return (
    <div style={{ maxWidth: 500, margin: '0 auto', padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20 }}>节目投票</h2>
          <p style={{ fontSize: 13, color: '#aaa' }}>欢迎，{user.nickname}</p>
        </div>
        <button onClick={() => { localStorage.clear(); setUser(null); }} style={{
          background: 'none', border: '1px solid #555', color: '#aaa', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13,
        }}>退出</button>
      </div>

      {message && (
        <div style={{
          textAlign: 'center', padding: '10px', borderRadius: 8, marginBottom: 14,
          background: message.includes('成功') ? '#27ae6033' : '#e9456033',
          color: message.includes('成功') ? '#2ecc71' : '#e94560', fontSize: 14,
        }}>
          {message}
        </div>
      )}

      {activeProgram && (
        <div style={{
          background: 'linear-gradient(135deg, #e9456033, #c0392b33)',
          border: '1px solid #e94560', borderRadius: 12, padding: '14px 18px',
          marginBottom: 16, textAlign: 'center',
        }}>
          <div style={{ fontSize: 13, color: '#e94560', marginBottom: 4 }}>当前正在投票</div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{activeProgram.name}</div>
        </div>
      )}

      <style>{`@keyframes pulse { 0%,100% { box-shadow: 0 0 8px #e9456044; } 50% { box-shadow: 0 0 20px #e9456088; } }`}</style>

      {programs.map((p, i) => (
        <ProgramCard key={p.id} program={p} index={i} hasVoted={myVotes.includes(p.id)} onVote={() => handleVote(p.id)} />
      ))}
    </div>
  );
}
