import jwt from 'jsonwebtoken';
import { getPool } from '../db/db.js';

// 1. Is the person logged in?
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Login required' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    req.db = getPool(req.user.demo === true);
    next();
  } catch (err) {
    if (err.status === 503) return res.status(503).json({ error: err.message });
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// 2. Does their role allow this route?
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission' });
    }
    next();
  };
}
