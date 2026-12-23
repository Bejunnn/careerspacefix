const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function httpError(status, message, fields) {
  const error = new Error(message);
  error.status = status;
  error.expose = true;
  error.fields = fields;
  return error;
}

const isUuid = (value) => typeof value === 'string' && UUID_PATTERN.test(value);

/** Parameter query sebagai string (abaikan array/objek seperti ?q=a&q=b). */
const queryText = (value) => (typeof value === 'string' ? value.trim().slice(0, 100) : '');

/** Pola ILIKE "mengandung teks". Wildcard dan karakter kutip dari pengguna dibuang. */
const containsPattern = (value) => `%${value.replace(/[%_*"\\]/g, '')}%`;

/** Lempar error Supabase sebagai 500 (detail hanya tercatat di log server). */
function unwrap({ data, error }) {
  if (error) throw Object.assign(new Error(error.message), { cause: error, code: error.code });
  return data;
}

module.exports = { httpError, isUuid, queryText, containsPattern, unwrap };
