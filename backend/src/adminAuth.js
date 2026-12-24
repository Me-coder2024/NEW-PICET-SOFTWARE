const crypto = require('crypto');
const config = require('./config');

// Derive a stable signing key when ADMIN_SECRET is set; otherwise generate an ephemeral key per run.
const TOKEN_SECRET = config.adminSecret
  ? crypto.createHash('sha256').update(config.adminSecret).digest()
  : crypto.randomBytes(32);

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPassword(input) {
  if (typeof input !== 'string' || !input) return false;
  return safeEqualString(input, config.adminPassword);
}

function signToken() {
  const payload = {
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return { token: `${encoded}.${sig}`, expiresIn: TOKEN_TTL_MS };
}

function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  if (!safeEqualString(sig, expected)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';

  if (!token || !verifyToken(token)) {
    return res.status(401).json({ message: 'Admin authentication required.' });
  }
  return next();
}

module.exports = { verifyPassword, signToken, requireAdmin };
