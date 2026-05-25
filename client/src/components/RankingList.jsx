import React from 'react';

const medals = ['🥇', '🥈', '🥉'];
const prizes = ['乐虎饮料 3箱', '乐虎饮料 2箱', '乐虎饮料 1箱'];

export default function RankingList({ rankings }) {
  if (!rankings || rankings.length === 0) {
    return <p style={{ textAlign: 'center', color: '#888', padding: 40 }}>暂无投票数据</p>;
  }

  const top3 = rankings.slice(0, 3);
  const rest = rankings.slice(3, 10);

  return (
    <div>
      {/* Top 3 podium */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
        {top3.map((p, i) => (
          <div key={p.id} style={{
            background: i === 0 ? 'linear-gradient(180deg, #ffd70022, #1a1a2e)' :
                        i === 1 ? 'linear-gradient(180deg, #c0c0c022, #1a1a2e)' :
                                  'linear-gradient(180deg, #cd7f3222, #1a1a2e)',
            borderRadius: 16, padding: '20px 16px', textAlign: 'center',
            border: i === 0 ? '2px solid #ffd700' : i === 1 ? '2px solid #c0c0c0' : '2px solid #cd7f32',
            minWidth: 100, flex: 1, maxWidth: 160,
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>{medals[i]}</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{p.name}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#e94560' }}>{p.vote_count} 票</div>
            <div style={{ fontSize: 11, color: '#ffd700', marginTop: 6 }}>{prizes[i]}</div>
          </div>
        ))}
      </div>

      {/* 4-10 ranking */}
      {rest.length > 0 && (
        <div style={{ background: '#1a1a2e', borderRadius: 14, padding: '16px 20px' }}>
          <h3 style={{ fontSize: 15, color: '#aaa', marginBottom: 12 }}>🏆 第 4~10 名 — 精美周边礼品</h3>
          {rest.map((p, i) => (
            <div key={p.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '10px 0', borderBottom: i < rest.length - 1 ? '1px solid #222' : 'none',
            }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ color: '#888', fontWeight: 700, width: 24 }}>{i + 4}</span>
                <span style={{ fontWeight: 600 }}>{p.name}</span>
              </div>
              <span style={{ color: '#e94560', fontWeight: 700 }}>{p.vote_count} 票</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
