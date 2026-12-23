const jwt = require('jsonwebtoken');
const { httpError } = require('../utils/http');

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw httpError(503, 'JWT_SECRET belum diisi (minimal 32 karakter) di backend/.env');
  return secret;
}

const signToken = (user) =>
  jwt.sign({ role: user.role }, jwtSecret(), { subject: user.id, expiresIn: '7d', algorithm: 'HS256' });

function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw httpError(401, 'Silakan masuk terlebih dahulu.');
  const secret = jwtSecret();
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    req.userId = payload.sub;
    req.userRole = payload.role;
  } catch {
    throw httpError(401, 'Sesi tidak valid atau sudah berakhir. Silakan masuk lagi.');
  }
  next();
}

/** Dipasang setelah requireAuth. */
const requireRole = (role) => (req, res, next) => {
  if (req.userRole !== role) throw httpError(403, 'Anda tidak memiliki akses ke fitur ini.');
  next();
};

module.exports = { jwtSecret, signToken, requireAuth, requireRole };
