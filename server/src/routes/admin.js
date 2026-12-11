import { Router } from 'express';
import { query } from '../db.js';
import { hashPassword, requireAdmin, requireLogin } from '../auth.js';
import { HttpError, id, oneOf, text } from '../helpers.js';

const router = Router();
router.use(requireLogin, requireAdmin);

router.get('/posts', async (req, res) => {
  res.json(await query(
    `SELECT p.post_id, p.title, p.description, p.post_type, p.status, u.full_name AS owner_name
     FROM skill_posts p JOIN users u ON u.user_id = p.user_id
     ORDER BY p.post_id DESC`));
});

// The admin posts an offer or request on behalf of an instructor account.
router.post('/posts', async (req, res) => {
  const body = req.body || {};
  const instructorId = id(body.instructor_id);
  const [instructor] = await query(
    "SELECT user_id FROM users WHERE user_id = ? AND role = 'instructor'", [instructorId]);
  if (!instructor) throw new HttpError(400, 'Choose an instructor account.');
  const categoryId = id(body.category_id);
  const [category] = await query('SELECT category_id FROM categories WHERE category_id = ?', [categoryId]);
  if (!category) throw new HttpError(400, 'Category not found.');
  const postType = oneOf(body.post_type, ['offer', 'request'], 'type');
  const title = text(body.title, 'Title', 120);
  const description = text(body.description, 'Description', 1000, { min: 10 });
  const result = await query(
    `INSERT INTO skill_posts (user_id, category_id, post_type, title, description)
     VALUES (?, ?, ?, ?, ?)`,
    [instructorId, categoryId, postType, title, description]);
  res.status(201).json({ post_id: result.insertId });
});

router.patch('/posts/:postId', async (req, res) => {
  const status = oneOf(req.body?.status, ['open', 'closed'], 'status');
  const result = await query('UPDATE skill_posts SET status = ? WHERE post_id = ?', [status, id(req.params.postId)]);
  if (!result.affectedRows) throw new HttpError(404, 'Post not found.');
  res.json({ message: 'Post updated.' });
});

router.delete('/posts/:postId', async (req, res) => {
  const result = await query('DELETE FROM skill_posts WHERE post_id = ?', [id(req.params.postId)]);
  if (!result.affectedRows) throw new HttpError(404, 'Post not found.');
  res.json({ message: 'Post deleted.' });
});

// The admin creates an instructor account.
router.post('/instructors', async (req, res) => {
  const body = req.body || {};
  const fullName = text(body.full_name, 'Full name', 100);
  const email = text(body.email, 'Email', 150).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Enter a valid email.');
  const password = text(body.password, 'Password', 72, { min: 8 });
  const program = text(body.program, 'Program', 100, { min: 0 });
  const bio = text(body.bio, 'Bio', 500, { min: 0 });
  try {
    const result = await query(
      `INSERT INTO users (full_name, email, password_hash, role, program, bio)
       VALUES (?, ?, ?, 'instructor', ?, ?)`,
      [fullName, email, hashPassword(password), program, bio]);
    res.status(201).json({ user_id: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'That email is already registered.');
    throw error;
  }
});

// Users and roles: only an admin can make someone an instructor.
router.get('/users', async (req, res) => {
  res.json(await query('SELECT user_id, full_name, email, role FROM users ORDER BY user_id'));
});

router.patch('/users/:userId', async (req, res) => {
  const role = oneOf(req.body?.role, ['student', 'instructor', 'admin'], 'role');
  const userId = id(req.params.userId);
  if (userId === req.user.user_id) throw new HttpError(400, 'You cannot change your own role.');
  const result = await query('UPDATE users SET role = ? WHERE user_id = ?', [role, userId]);
  if (!result.affectedRows) throw new HttpError(404, 'User not found.');
  res.json({ message: 'Role updated.' });
});

export default router;