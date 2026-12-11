import { Router } from 'express';
import { query } from '../db.js';
import { requireLogin } from '../auth.js';
import { HttpError, id, oneOf, text } from '../helpers.js';
import { recommend } from '../recommender.js';

const router = Router();
router.use(requireLogin);

const SELECT_POSTS = `
  SELECT p.post_id, p.user_id, p.category_id, p.post_type, p.title, p.description, p.status,
         c.name AS category_name, u.full_name AS owner_name, u.program AS owner_program,
         u.bio AS owner_bio
  FROM skill_posts p
  JOIN categories c ON c.category_id = p.category_id
  JOIN users u ON u.user_id = p.user_id`;

// Search and filter. Use ?mine=1 to list your own posts.
router.get('/', async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.mine === '1') {
    where.push('p.user_id = ?');
    params.push(req.user.user_id);
  } else {
    where.push("p.status = 'open'");
  }
  if (req.query.search) {
    const like = `%${String(req.query.search).trim()}%`;
    where.push('(p.title LIKE ? OR p.description LIKE ?)');
    params.push(like, like);
  }
  if (req.query.category) {
    where.push('p.category_id = ?');
    params.push(id(req.query.category));
  }
  if (req.query.type) {
    where.push('p.post_type = ?');
    params.push(oneOf(req.query.type, ['offer', 'request'], 'type'));
  }
  res.json(await query(`${SELECT_POSTS} WHERE ${where.join(' AND ')} ORDER BY p.post_id DESC`, params));
});

router.get('/recommendations', async (req, res) => {
  const wants = await query(
    `${SELECT_POSTS} WHERE p.user_id = ? AND p.post_type = 'request' AND p.status = 'open'`,
    [req.user.user_id]);
  const offers = await query(
    `${SELECT_POSTS} WHERE p.user_id <> ? AND p.post_type = 'offer' AND p.status = 'open'`,
    [req.user.user_id]);
  res.json({ has_wants: wants.length > 0, matches: recommend(wants, offers) });
});

async function readPost(body = {}) {
  const post = {
    category_id: id(body.category_id),
    post_type: oneOf(body.post_type, ['offer', 'request'], 'type'),
    title: text(body.title, 'Title', 120),
    description: text(body.description, 'Description', 1000, { min: 10 }),
    status: oneOf(body.status || 'open', ['open', 'closed'], 'status'),
  };
  const [category] = await query('SELECT category_id FROM categories WHERE category_id = ?', [post.category_id]);
  if (!category) throw new HttpError(400, 'Category not found.');
  return post;
}

async function findOwnPost(postId, user) {
  const [post] = await query('SELECT user_id FROM skill_posts WHERE post_id = ?', [postId]);
  if (!post) throw new HttpError(404, 'Post not found.');
  if (post.user_id !== user.user_id) throw new HttpError(403, 'You can only change your own posts.');
}

router.post('/', async (req, res) => {
  const p = await readPost(req.body);
  const result = await query(
    `INSERT INTO skill_posts (user_id, category_id, post_type, title, description, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.user_id, p.category_id, p.post_type, p.title, p.description, p.status]);
  res.status(201).json({ post_id: result.insertId });
});

router.put('/:postId', async (req, res) => {
  const postId = id(req.params.postId);
  await findOwnPost(postId, req.user);
  const p = await readPost(req.body);
  await query(
    `UPDATE skill_posts SET category_id = ?, post_type = ?, title = ?, description = ?, status = ?
     WHERE post_id = ?`,
    [p.category_id, p.post_type, p.title, p.description, p.status, postId]);
  res.json({ message: 'Post updated.' });
});

router.delete('/:postId', async (req, res) => {
  const postId = id(req.params.postId);
  await findOwnPost(postId, req.user);
  await query('DELETE FROM skill_posts WHERE post_id = ?', [postId]);
  res.json({ message: 'Post deleted.' });
});

export default router;