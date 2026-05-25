import React, { useState } from 'react';
import VotePage from './pages/VotePage';
import AdminPage from './pages/AdminPage';
import ScreenPage from './pages/ScreenPage';

const PAGES = {
  vote: VotePage,
  admin: AdminPage,
  screen: ScreenPage,
};

export default function App() {
  const [page, setPage] = useState('vote');

  const Page = PAGES[page] || VotePage;

  return (
    <div>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        background: '#1a1a2e', display: 'flex', gap: 4, padding: '8px 16px',
        borderBottom: '1px solid #333', justifyContent: 'center', flexWrap: 'wrap',
      }}>
        {[
          ['vote', '观众投票'],
          ['screen', '大屏展示'],
          ['admin', '管理后台'],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setPage(key)}
            style={{
              padding: '8px 20px', border: 'none', borderRadius: 6, cursor: 'pointer',
              fontSize: 14, fontWeight: 600,
              background: page === key ? '#e94560' : '#333',
              color: '#fff',
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <div style={{ paddingTop: 52 }}>
        <Page />
      </div>
    </div>
  );
}
