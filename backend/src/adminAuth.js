const crypto = require('crypto');
const config = require('./config');

// Use ADMIN_SECRET when configured; otherwise derive a deterministic key from server config
// so existing sessions remain valid across `node --watch` restarts.
const TOKEN_SECRET = config.adminSecret
  ? crypto.createHash('sha256').update(config.adminSecret).digest()
  : crypto
      .createHmac('sha256', 'picet2027-portal-token-key')
      .update(`${config.adminPassword}\0${config.mongoUri || ''}`)
      .digest();

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function safeEqualString(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Verify master ADMIN_PASSWORD from backend/.env. */
function verifyPassword(input) {
  if (typeof input !== 'string' || !input) return false;
  return safeEqualString(input, config.adminPassword);
}

/** Hash a portal user password with scrypt and a random 16-byte salt. */
function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/** Verify a plaintext password against a stored "salt:hash" scrypt digest. */
function verifyHashedPassword(plain, stored) {
  if (typeof plain !== 'string' || !plain || typeof stored !== 'string' || !stored.includes(':')) {
    return false;
  }
  const [salt, hexHash] = stored.split(':');
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/** Sign an HMAC-SHA256 bearer token for Admin, Staff, or Evaluator sessions. */
function signToken(user = { id: 'master', name: 'Admin', email: '', role: 'Admin' }) {
  const payload = {
    id: String(user.id || 'master'),
    name: String(user.name || user.role || 'Admin'),
    email: String(user.email || ''),
    role: String(user.role || 'Admin'),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresIn: TOKEN_TTL_MS,
    user: {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    },
  };
}

function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  if (!safeEqualString(sig, expected)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (typeof payload.exp !== 'number' || payload.exp <= Date.now()) return null;
    if (!['Admin', 'Staff', 'Evaluator'].includes(payload.role)) return null;
    return {
      id: String(payload.id || 'master'),
      name: String(payload.name || payload.role),
      email: String(payload.email || ''),
      role: payload.role,
    };
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';
  const user = token ? verifyToken(token) : null;

  if (!user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  req.user = user;
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Authentication required.' });
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission for this action.' });
    }
    return next();
  };
}

// Backwards-compatible alias
const requireAdmin = requireAuth;

module.exports = {
  verifyPassword,
  hashPassword,
  verifyHashedPassword,
  signToken,
  requireAuth,
  requireAdmin,
  requireRole,
};
