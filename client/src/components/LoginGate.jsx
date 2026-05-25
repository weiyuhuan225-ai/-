import React, { useState } from 'react';
import { api } from '../utils/api';

export default function LoginGate({ onLogin }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.login(nickname);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: 20 }}>
      <form onSubmit={handleSubmit} style={{
        background: '#1a1a2e', borderRadius: 16, padding: '40px 30px', width: '100%', maxWidth: 380,
        boxShadow: '0 8px 32px rgba(233,69,96,0.15)',
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: 8, fontSize: 24 }}>现场投票</h2>
        <p style={{ textAlign: 'center', color: '#aaa', marginBottom: 24, fontSize: 14 }}>
          输入昵称，参与现场互动投票
        </p>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="请输入你的昵称"
          maxLength={12}
          autoFocus
          style={{
            width: '100%', padding: '14px 16px', borderRadius: 10,
            border: '2px solid #333', background: '#0f0f1a', color: '#fff',
            fontSize: 16, outline: 'none', marginBottom: 16,
          }}
        />
        {error && <p style={{ color: '#e94560', fontSize: 13, marginBottom: 12 }}>{error}</p>}
        <button type="submit" disabled={loading} style={{
          width: '100%', padding: '14px', borderRadius: 10, border: 'none',
          background: 'linear-gradient(135deg, #e94560, #c0392b)', color: '#fff',
          fontSize: 18, fontWeight: 700, cursor: 'pointer',
          opacity: loading ? 0.6 : 1,
        }}>
          {loading ? '进入中...' : '进入投票'}
        </button>
      </form>
    </div>
  );
}
