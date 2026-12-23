const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

export const TOKEN_KEY = 'careerspace.token';

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = server tidak terjangkau
    this.fields = fields; // error validasi per kolom
  }
}

async function request(path, { body, headers, ...options } = {}) {
  let response;
  const token = localStorage.getItem(TOKEN_KEY);
  // FormData dikirim apa adanya: browser yang mengisi Content-Type beserta boundary
  const isForm = body instanceof FormData;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: isForm || body === undefined ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Tidak dapat terhubung ke server.', 0);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // Token kedaluwarsa/ditolak: beri tahu AuthContext agar keluar
    if (response.status === 401 && token && token === localStorage.getItem(TOKEN_KEY) && path !== '/auth/login') {
      window.dispatchEvent(new Event('auth:expired'));
    }
    // Mengikuti format error backend: { error: { message } }
    throw new ApiError(data?.error?.message || `Permintaan gagal (${response.status})`, response.status, data?.error?.fields);
  }
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};
