const BASE = '/api';

function getToken() { return localStorage.getItem('forge_token'); }
function setToken(t) { t ? localStorage.setItem('forge_token', t) : localStorage.removeItem('forge_token'); }

async function req(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(BASE + path, { ...options, headers });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;
  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
  return data;
}

export const api = {
  register: (email, password) => req('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) => req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  getToken, setToken,

  program: () => req('/program'),

  getSettings: () => req('/settings'),
  saveSettings: (s) => req('/settings', { method: 'PUT', body: JSON.stringify(s) }),

  getLogs: (date) => req(`/logs?date=${date}`),
  addLog: (entry) => req('/logs', { method: 'POST', body: JSON.stringify(entry) }),
  deleteLog: (id) => req(`/logs/${id}`, { method: 'DELETE' }),
  clearLogs: (date) => req(`/logs?date=${date}`, { method: 'DELETE' }),

  estimatePhoto: (file) => {
    const fd = new FormData();
    fd.append('photo', file);
    return req('/gemini/estimate', { method: 'POST', body: fd });
  },

  getFoodLibrary: () => req('/food-library'),
  addFood: (f) => req('/food-library', { method: 'POST', body: JSON.stringify(f) }),
  deleteFood: (id) => req(`/food-library/${id}`, { method: 'DELETE' }),

  getWeights: () => req('/weight'),
  addWeight: (kg) => req('/weight', { method: 'POST', body: JSON.stringify({ kg }) }),
  deleteWeight: (id) => req(`/weight/${id}`, { method: 'DELETE' }),

  getFreq: (weekKey) => req(`/freq?weekKey=${weekKey}`),
  addFreq: (weekKey) => req('/freq', { method: 'POST', body: JSON.stringify({ weekKey }) }),
  deleteFreq: (id) => req(`/freq/${id}`, { method: 'DELETE' }),

  getKegel: (date) => req(`/kegel?date=${date}`),
  addKegel: (date, session) => req('/kegel', { method: 'POST', body: JSON.stringify({ date, session }) }),
  deleteKegel: (id) => req(`/kegel/${id}`, { method: 'DELETE' }),

  getSupplements: (date) => req(`/supplements?date=${date}`),
  toggleSupplement: (date, index) => req('/supplements/toggle', { method: 'POST', body: JSON.stringify({ date, index }) }),

  getSetChecks: (date, dayKey) => req(`/set-checks?date=${date}&dayKey=${dayKey}`),
  toggleSetCheck: (date, dayKey, exerciseIndex, setNumber) =>
    req('/set-checks/toggle', { method: 'POST', body: JSON.stringify({ date, dayKey, exerciseIndex, setNumber }) }),
};
