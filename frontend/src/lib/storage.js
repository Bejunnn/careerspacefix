// Semua data disimpan per akun, agar tidak tercampur saat berganti akun di browser yang sama
export const storageKey = (base, userId) => (userId ? `${base}:${userId}` : base);

export function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const HISTORY = 'careerspace_tools_history';

export const readHistory = (userId) => {
  const list = readJson(storageKey(HISTORY, userId), []);
  return Array.isArray(list) ? list : [];
};

export const clearHistory = (userId) => writeJson(storageKey(HISTORY, userId), []);

/** Riwayat hanya dicatat untuk pengguna yang login (tab Profil butuh login). Maks. 30 entri. */
export function addHistory(userId, tool, summary) {
  if (!userId) return;
  const rest = readHistory(userId).filter((item) => item.tool !== tool || item.summary !== summary);
  writeJson(storageKey(HISTORY, userId), [{ tool, summary, at: Date.now() }, ...rest].slice(0, 30));
}
