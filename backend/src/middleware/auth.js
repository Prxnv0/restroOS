// Authentication middleware.
// Verifies the JWT cookie and attaches the decoded user payload to req.user.
// Throws 401 if the cookie is missing or the token is invalid/expired.
//
// v2 (staff management): also rejects users whose account a manager has
// deactivated, even if they still hold a valid token. The active flag is
// cached for a short time so this doesn't add a database round trip to
// every request; deactivating a user clears their cache entry immediately.
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const AppError = require('../utils/errors');

const JWT_SECRET = process.env.JWT_SECRET;
const ACTIVE_TTL_MS = 30 * 1000;
const activeCache = new Map(); // userId -> { active, at }

async function isActive(userId) {
  const hit = activeCache.get(userId);
  if (hit && Date.now() - hit.at < ACTIVE_TTL_MS) return hit.active;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { isActive: true } });
  const active = !!user?.isActive;
  activeCache.set(userId, { active, at: Date.now() });
  return active;
}

async function authMiddleware(req, res, next) {
  // Try cookie first, then Authorization header (for clients that can't rely
  // on cookies — e.g. browsers with 3rd-party cookie blocking in incognito).
  let token = req.cookies?.token;
  if (!token) {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }
  if (!token) {
    return next(AppError.UNAUTHORIZED('Authentication required'));
  }
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(AppError.UNAUTHORIZED('Session expired. Please log in again.'));
    }
    return next(AppError.UNAUTHORIZED('Invalid or tampered token'));
  }
  try {
    if (!(await isActive(payload.sub))) {
      return next(AppError.UNAUTHORIZED('This account has been deactivated. Please speak to your manager.'));
    }
  } catch (err) {
    return next(err);
  }
  req.user = {
    id: payload.sub,
    role: payload.role,
    name: payload.name,
  };
  next();
}

authMiddleware.forgetUser = (userId) => activeCache.delete(userId);

module.exports = authMiddleware;
