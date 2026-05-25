import React from 'react';

export default function ProgramCard({ program, hasVoted, onVote, index }) {
  const isActive = program.status === 'active';
  const isClosed = program.status === 'closed';

  return (
    <div style={{
      background: isActive ? '#1e1e3a' : '#1a1a2e',
      borderRadius: 14,
      padding: '16px',
      marginBottom: 12,
      border: isActive ? '2px solid #e94560' : '1px solid #333',
      animation: isActive ? 'pulse 2s infinite' : 'none',
      opacity: isClosed ? 0.5 : 1,
      transition: 'all 0.3s',
    }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: isActive ? 'linear-gradient(135deg, #e94560, #c0392b)' : '#333',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, fontWeight: 800, flexShrink: 0,
        }}>
          {index + 1}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{program.name}</div>
          {program.performer && (
            <div style={{ fontSize: 13, color: '#aaa', marginBottom: 4 }}>表演者：{program.performer}</div>
          )}
          <div style={{ fontSize: 13, color: '#e94560', fontWeight: 600 }}>
            已获 {program.vote_count || 0} 票
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          {hasVoted ? (
            <span style={{
              background: '#27ae60', color: '#fff', padding: '8px 16px',
              borderRadius: 8, fontSize: 14, fontWeight: 700,
            }}>已投票</span>
          ) : isActive ? (
            <button onClick={onVote} style={{
              background: 'linear-gradient(135deg, #e94560, #c0392b)',
              border: 'none', color: '#fff', padding: '8px 20px',
              borderRadius: 8, fontSize: 15, fontWeight: 700, cursor: 'pointer',
            }}>投票</button>
          ) : isClosed ? (
            <span style={{ color: '#666', fontSize: 13 }}>已结束</span>
          ) : (
            <span style={{ color: '#888', fontSize: 13 }}>待开始</span>
          )}
        </div>
      </div>
    </div>
  );
}
