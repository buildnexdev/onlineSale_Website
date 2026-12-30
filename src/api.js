const TOKEN_KEY = 'buildnex_customer_token';

export function apiBase() {
  const fromEnv = import.meta.env.VITE_API_URL;
  if (fromEnv) return String(fromEnv).replace(/\/$/, '');
  if (import.meta.env.DEV) return '/api';
  if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return 'http://127.0.0.1:3001';
  return '/api';
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(value) {
  if (value) localStorage.setItem(TOKEN_KEY, value);
  else localStorage.removeItem(TOKEN_KEY);
}

export function asList(value) {
  return Array.isArray(value) ? value : [];
}

export async function api(pathName, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const t = getToken();
  if (t) {
    headers.Authorization = 'Bearer ' + t;
    headers['X-Auth-Token'] = t;
  }

  let body = options.body;
  if (body && !(body instanceof FormData) && typeof body === 'object') {
    body = JSON.stringify(body);
  }

  const raw = String(pathName).replace(/^\//, '');
  const qIndex = raw.indexOf('?');
  const route = qIndex === -1 ? raw : raw.slice(0, qIndex);
  const extra = qIndex === -1 ? '' : '?' + raw.slice(qIndex + 1);
  const res = await fetch(apiBase() + '/' + route + extra, {
    method: options.method || 'GET',
    headers,
    body,
  });
  const type = res.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await res.json().catch(() => ({})) : {};
  if (!res.ok || data.success !== true) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data.data;
}

export function rupee(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}
