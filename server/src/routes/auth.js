import { Router } from 'express';
import { query } from '../db.js';
import { checkPassword, createToken, hashPassword, requireLogin } from '../auth.js';
import { HttpError, text } from '../helpers.js';
import { notifyWelcome } from '../notify.js';

const router = Router();

router.post('/register', async (req, res) => {
  const body = req.body || {};
  const fullName = text(body.full_name, 'Full name', 100);
  const email = text(body.email, 'Email', 150).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Enter a valid email.');
  const password = text(body.password, 'Password', 72, { min: 8 });
  try {
    const result = await query(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      [fullName, email, hashPassword(password)],
    );
    notifyWelcome({ full_name: fullName, email });
    res.status(201).json({ token: createToken(result.insertId) });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'That email is already registered.');
    throw error;
  }
});

router.post('/login', async (req, res) => {
  const body = req.body || {};
  const email = text(body.email, 'Email', 150).toLowerCase();
  const password = text(body.password, 'Password', 72);
  const [user] = await query('SELECT user_id, password_hash FROM users WHERE email = ?', [email]);
  if (!user || !checkPassword(password, user.password_hash)) {
    throw new HttpError(401, 'Wrong email or password.');
  }
  res.json({ token: createToken(user.user_id) });
});

router.get('/me', requireLogin, (req, res) => res.json(req.user));

// Student skill profile
router.put('/me', requireLogin, async (req, res) => {
  const body = req.body || {};
  const fullName = text(body.full_name, 'Full name', 100);
  const program = text(body.program, 'Program', 100, { min: 0 });
  const bio = text(body.bio, 'Bio', 500, { min: 0 });
  await query('UPDATE users SET full_name = ?, program = ?, bio = ? WHERE user_id = ?',
    [fullName, program, bio, req.user.user_id]);
  res.json({ ...req.user, full_name: fullName, program, bio });
});

export default router;