const BASE = '/api';

function token() {
  return localStorage.getItem('token');
}

async function request(url, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  const t = token();
  if (t) headers['Authorization'] = `Bearer ${t}`;
  const res = await fetch(BASE + url, { ...opts, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  login: (nickname) => request('/auth/login', { method: 'POST', body: JSON.stringify({ nickname }) }),
  adminLogin: (password) => request('/auth/admin', { method: 'POST', body: JSON.stringify({ password }) }),
  me: () => request('/auth/me'),

  // Programs
  getPrograms: () => request('/programs'),
  createProgram: (formData) => {
    const t = token();
    return fetch(BASE + '/programs', {
      method: 'POST',
      headers: { Authorization: `Bearer ${t}` },
      body: formData,
    }).then((r) => r.json());
  },
  updateProgram: (id, formData) => {
    const t = token();
    return fetch(BASE + '/programs/' + id, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${t}` },
      body: formData,
    }).then((r) => r.json());
  },
  deleteProgram: (id) => request('/programs/' + id, { method: 'DELETE' }),
  setProgramStatus: (id, status) => request('/programs/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Votes
  vote: (programId) => request('/votes', { method: 'POST', body: JSON.stringify({ program_id: programId }) }),
  myVotes: () => request('/votes/mine'),
  rankings: () => request('/votes/rankings'),
};
