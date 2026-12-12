const API_BASE = '/api';
const LOCAL_KEY = 'campusride_token';
const SESSION_KEY = 'campusride_token_session';

export function readToken() {
  return localStorage.getItem(LOCAL_KEY) || sessionStorage.getItem(SESSION_KEY);
}

export function storeToken(token, remember) {
  clearTokens();
  if (remember) localStorage.setItem(LOCAL_KEY, token);
  else sessionStorage.setItem(SESSION_KEY, token);
}

export function clearTokens() {
  localStorage.removeItem(LOCAL_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = readToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the CampusRide server. Please check that it is running.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error((data && data.error) || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  get: (path, options) => request(path, options),
  post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options = {}) => request(path, { ...options, method: 'PUT', body }),
  del: (path, options = {}) => request(path, { ...options, method: 'DELETE' }),
};
