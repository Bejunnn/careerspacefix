// Batas waktu meninggalkan tab. Untuk tes cepat, ubah sementara menjadi 30 * 1000 (30 detik).
export const CANDIDATE_HIDDEN_TIMEOUT_MS = 60 * 60 * 1000; // kandidat: 60 menit
export const ADMIN_HIDDEN_TIMEOUT_MS = 30 * 60 * 1000; // admin HR: 30 menit

import { TOKEN_KEY } from './api';

export const SESSION_EXPIRED_MESSAGE = 'Sesi Anda telah berakhir demi keamanan. Silakan login kembali.';
export const USER_KEY = 'careerspace.user';
export const HIDDEN_KEY = 'lastHiddenAt';
export const EXPIRED_KEY = 'careerspace.sessionExpired';

export function markHidden() {
  if (localStorage.getItem(TOKEN_KEY)) localStorage.setItem(HIDDEN_KEY, Date.now().toString());
}

export function isHiddenTooLong() {
  const hiddenAt = Number(localStorage.getItem(HIDDEN_KEY));
  if (!hiddenAt || !localStorage.getItem(TOKEN_KEY)) return false;

  let role;
  try {
    role = JSON.parse(localStorage.getItem(USER_KEY))?.role;
  } catch {
    role = 'admin_hr'; // data rusak: pakai batas paling ketat
  }
  const limit = role === 'admin_hr' ? ADMIN_HIDDEN_TIMEOUT_MS : CANDIDATE_HIDDEN_TIMEOUT_MS;
  return Date.now() - hiddenAt > limit;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(HIDDEN_KEY);
}

export function expireSession() {
  localStorage.setItem(EXPIRED_KEY, '1'); // ditulis dulu agar tab lain ikut tahu
  clearSession();
}
