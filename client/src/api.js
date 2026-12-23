const configuredApiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = configuredApiBase || '/api';

export function getToken() {
  return localStorage.getItem('sp_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('sp_token', token);
  else localStorage.removeItem('sp_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  demoLogin: () => request('/auth/demo', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Curriculum & Progress
  getCurriculum: (classLevel, stream) =>
    request(`/curriculum?classLevel=${encodeURIComponent(classLevel)}&stream=${encodeURIComponent(stream || 'General')}`),
  updateProgress: (payload) => request('/curriculum/progress', { method: 'POST', body: JSON.stringify(payload) }),

  // College (JU & CLUJ NEP 2020)
  getCollegeCurriculum: ({ university, programme, semester, nepCategory = 'ALL' }) =>
    request(
      `/college?university=${encodeURIComponent(university)}&programme=${encodeURIComponent(
        programme
      )}&semester=${encodeURIComponent(semester)}&nepCategory=${encodeURIComponent(nepCategory)}`
    ),
  updateCollegeProgress: (payload) =>
    request('/college/progress', { method: 'POST', body: JSON.stringify(payload) }),

  // Goals
  getGoals: () => request('/goals'),
  createGoal: (payload) => request('/goals', { method: 'POST', body: JSON.stringify(payload) }),
  updateGoal: (id, payload) => request(`/goals/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteGoal: (id) => request(`/goals/${id}`, { method: 'DELETE' }),

  // Timer & Mock Sessions
  getSessions: () => request('/sessions'),
  logSession: (payload) => request('/sessions', { method: 'POST', body: JSON.stringify(payload) }),

  // Analytics
  getAnalytics: (classLevel, stream) =>
    request(`/analytics?classLevel=${encodeURIComponent(classLevel)}&stream=${encodeURIComponent(stream || 'General')}`),
};
