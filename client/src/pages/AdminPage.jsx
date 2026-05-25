import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';

const statusLabels = { pending: '待开始', active: '投票中', closed: '已结束' };
const statusColors = { pending: '#888', active: '#e94560', closed: '#27ae60' };

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [programs, setPrograms] = useState([]);
  const [editing, setEditing] = useState(null);
  const formRef = useRef(null);

  const [form, setForm] = useState({ name: '', performer: '', description: '', sort_order: 0 });
  const [image, setImage] = useState(null);

  const load = async () => {
    try {
      const data = await api.getPrograms();
      setPrograms(data);
    } catch {}
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const data = await api.adminLogin(password);
      localStorage.setItem('adminToken', data.token);
      setAuthed(true);
      setErr('');
    } catch (err) {
      setErr('密码错误');
    }
  };

  useEffect(() => {
    const t = localStorage.getItem('adminToken');
    if (t) setAuthed(true);
  }, []);

  useEffect(() => {
    if (authed) load();
  }, [authed]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErr('节目名称不能为空');

    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('performer', form.performer);
    fd.append('description', form.description);
    fd.append('sort_order', form.sort_order);
    if (image) fd.append('image', image);

    try {
      if (editing) {
        await api.updateProgram(editing.id, fd);
      } else {
        await api.createProgram(fd);
      }
      setForm({ name: '', performer: '', description: '', sort_order: 0 });
      setImage(null);
      setEditing(null);
      setErr('');
      load();
    } catch (err) {
      setErr(err.message);
    }
  };

  const startEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, performer: p.performer, description: p.description, sort_order: p.sort_order });
    setImage(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('确定删除该节目？所有投票数据将一并删除。')) return;
    await api.deleteProgram(id);
    load();
  };

  const handleStatus = async (id, status) => {
    await api.setProgramStatus(id, status);
    load();
  };

  const exportCSV = () => {
    const header = '排名,编号,节目名称,表演者,票数\n';
    const rows = programs
      .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
      .map((p, i) => `${i + 1},${p.id},${p.name},${p.performer},${p.vote_count || 0}`)
      .join('\n');
    const BOM = '﻿';
    const blob = new Blob([BOM + header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '投票结果.csv';
    a.click();
  };

  if (!authed) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <form onSubmit={handleLogin} style={{
          background: '#1a1a2e', padding: '40px 30px', borderRadius: 16, width: '100%', maxWidth: 360,
        }}>
          <h2 style={{ textAlign: 'center', marginBottom: 24 }}>管理员登录</h2>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="请输入管理员密码" autoFocus
            style={{
              width: '100%', padding: '14px', borderRadius: 10, border: '2px solid #333',
              background: '#0f0f1a', color: '#fff', fontSize: 16, outline: 'none', marginBottom: 16,
            }} />
          {err && <p style={{ color: '#e94560', fontSize: 13, marginBottom: 12 }}>{err}</p>}
          <button type="submit" style={{
            width: '100%', padding: '14px', borderRadius: 10, border: 'none',
            background: 'linear-gradient(135deg, #e94560, #c0392b)', color: '#fff',
            fontSize: 18, fontWeight: 700, cursor: 'pointer',
          }}>登录</button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 22 }}>管理后台</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={exportCSV} style={{
            background: '#27ae60', border: 'none', color: '#fff', padding: '8px 16px',
            borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600,
          }}>导出 CSV</button>
          <button onClick={() => { localStorage.removeItem('adminToken'); setAuthed(false); }} style={{
            background: '#555', border: 'none', color: '#fff', padding: '8px 16px',
            borderRadius: 6, cursor: 'pointer', fontSize: 13,
          }}>退出</button>
        </div>
      </div>

      {/* Form */}
      <div style={{ background: '#1a1a2e', borderRadius: 14, padding: 20, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14, fontSize: 16 }}>{editing ? '编辑节目' : '添加节目'}</h3>
        {err && <p style={{ color: '#e94560', fontSize: 13, marginBottom: 12 }}>{err}</p>}

        <form onSubmit={handleSubmit} ref={formRef}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="节目名称 *" style={inputStyle} />
            <input value={form.performer} onChange={(e) => setForm({ ...form, performer: e.target.value })}
              placeholder="表演者" style={inputStyle} />
          </div>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="简介（可选）" style={{ ...inputStyle, width: '100%', marginBottom: 12 }} />
          <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: +e.target.value })}
              placeholder="排序" style={{ ...inputStyle, width: 80 }} />
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])}
              style={{ color: '#aaa', fontSize: 13 }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" style={{
              background: 'linear-gradient(135deg, #e94560, #c0392b)', border: 'none',
              color: '#fff', padding: '10px 24px', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer',
            }}>{editing ? '保存修改' : '添加节目'}</button>
            {editing && (
              <button type="button" onClick={() => { setEditing(null); setForm({ name: '', performer: '', description: '', sort_order: 0 }); }}
                style={{ background: '#555', border: 'none', color: '#fff', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
                取消
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Program list */}
      <h3 style={{ marginBottom: 14, fontSize: 16 }}>节目列表 ({programs.length})</h3>
      {programs.map((p, i) => (
        <div key={p.id} style={{
          background: '#1a1a2e', borderRadius: 12, padding: '14px 16px',
          marginBottom: 10, border: '1px solid #333',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <span style={{ color: '#e94560', fontWeight: 700 }}>#{i + 1}</span>
                <span style={{ fontWeight: 600 }}>{p.name}</span>
                {p.performer && <span style={{ color: '#aaa', fontSize: 12 }}>— {p.performer}</span>}
              </div>
              <div style={{ fontSize: 13, color: '#888' }}>
                票数: <span style={{ color: '#e94560', fontWeight: 700 }}>{p.vote_count || 0}</span>
                <span style={{ marginLeft: 12, color: statusColors[p.status] }}>
                  ● {statusLabels[p.status]}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {p.status !== 'active' && (
                <button onClick={() => handleStatus(p.id, 'active')} style={actionBtn('#e94560')}>开启投票</button>
              )}
              {p.status === 'active' && (
                <button onClick={() => handleStatus(p.id, 'closed')} style={actionBtn('#888')}>关闭投票</button>
              )}
              {p.status !== 'pending' && (
                <button onClick={() => handleStatus(p.id, 'pending')} style={actionBtn('#555')}>重置</button>
              )}
              <button onClick={() => startEdit(p)} style={actionBtn('#3498db')}>编辑</button>
              <button onClick={() => handleDelete(p.id)} style={actionBtn('#e74c3c')}>删除</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const inputStyle = {
  flex: 1, minWidth: 120, padding: '10px 14px', borderRadius: 8,
  border: '1px solid #333', background: '#0f0f1a', color: '#fff', fontSize: 14, outline: 'none',
};

const actionBtn = (color) => ({
  background: color, border: 'none', color: '#fff', padding: '5px 12px',
  borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
});
