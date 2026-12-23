import { safeHttpUrl } from './url';

const UPLOAD_PATH = '/storage/v1/object/public/cvs/';

/** true bila tautan menunjuk ke file yang diunggah ke bucket `cvs`. */
export const isUploadedCv = (url) => Boolean(url?.includes(UPLOAD_PATH));

/** Ringkasan CV yang enak dibaca, tanpa menampilkan URL mentah. */
export function describeCv(url, fullName) {
  const href = safeHttpUrl(url);
  if (!href) return null;

  const { pathname, hostname } = new URL(href);
  const name = fullName ? `CV - ${fullName}` : 'CV saya';
  if (!isUploadedCv(href)) {
    return { href, name, detail: `Tautan eksternal · ${hostname.replace(/^www\./, '')}` };
  }
  const extension = pathname.split('.').pop().toUpperCase();
  return { href, name, detail: `File ${extension}` };
}
