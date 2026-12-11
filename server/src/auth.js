import crypto from 'node:crypto';
import { query } from './db.js';
import { HttpError } from './helpers.js';

const DAY = 24 * 60 * 60 * 1000;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
}

export function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const attempt = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, 'hex'));
}

const sign = (data) =>
  crypto.createHmac('sha256', process.env.TOKEN_SECRET).update(data).digest('base64url');

// A token is "payload.signature". Changing the payload breaks the signature.
export function createToken(userId) {
  const data = Buffer.from(JSON.stringify({ userId, expires: Date.now() + DAY })).toString('base64url');
  return `${data}.${sign(data)}`;
}

function readToken(token) {
  const [data, signature] = token.split('.');
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  const payload = JSON.parse(Buffer.from(data, 'base64url').toString());
  return payload.expires > Date.now() ? payload : null;
}

export async function requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const payload = readToken(token);
  if (!payload) throw new HttpError(401, 'Please log in again.');
  const [user] = await query(
    'SELECT user_id, full_name, email, role, program, bio FROM users WHERE user_id = ?',
    [payload.userId],
  );
  if (!user) throw new HttpError(401, 'Account not found.');
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') throw new HttpError(403, 'Admins only.');
  next();
}