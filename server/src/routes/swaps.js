import { Router } from 'express';
import { query, transaction } from '../db.js';
import { requireLogin } from '../auth.js';
import { HttpError, id, oneOf, text } from '../helpers.js';
import { notifySwapRequested, notifySwapStatus } from '../notify.js';

const router = Router();
router.use(requireLogin);

// Requests you sent or received. Emails are shared only after acceptance.
router.get('/', async (req, res) => {
  const me = req.user.user_id;
  const rows = await query(
    `SELECT s.swap_id, s.message, s.status, s.requester_id, p.user_id AS owner_id,
            p.title, p.post_type,
            r.full_name AS requester_name, r.email AS requester_email,
            o.full_name AS owner_name, o.email AS owner_email
     FROM swap_requests s
     JOIN skill_posts p ON p.post_id = s.post_id
     JOIN users r ON r.user_id = s.requester_id
     JOIN users o ON o.user_id = p.user_id
     WHERE s.requester_id = ? OR p.user_id = ?
     ORDER BY s.swap_id DESC`,
    [me, me]);
  res.json(rows.map((row) =>
    row.status === 'accepted' ? row : { ...row, requester_email: null, owner_email: null }));
});

router.post('/', async (req, res) => {
  const postId = id(req.body?.post_id);
  const message = text(req.body?.message, 'Message', 500);
  const swapId = await transaction(async (run) => {
    // FOR UPDATE locks the post, so a double click cannot create two pending requests.
    const [post] = await run('SELECT user_id, status FROM skill_posts WHERE post_id = ? FOR UPDATE', [postId]);
    if (!post || post.status !== 'open') throw new HttpError(404, 'This post is not available.');
    if (post.user_id === req.user.user_id) throw new HttpError(400, 'You cannot request your own post.');
    const [existing] = await run(
      "SELECT swap_id FROM swap_requests WHERE post_id = ? AND requester_id = ? AND status = 'pending'",
      [postId, req.user.user_id]);
    if (existing) throw new HttpError(409, 'You already have a pending request for this post.');
    const result = await run(
      'INSERT INTO swap_requests (post_id, requester_id, message) VALUES (?, ?, ?)',
      [postId, req.user.user_id, message]);
    return result.insertId;
  });
  notifySwapRequested(swapId);
  res.status(201).json({ swap_id: swapId });
});

// The post owner accepts or declines. The sender can cancel.
router.patch('/:swapId', async (req, res) => {
  const swapId = id(req.params.swapId);
  const status = oneOf(req.body?.status, ['accepted', 'declined', 'cancelled'], 'status');
  const [swap] = await query(
    `SELECT s.requester_id, p.user_id AS owner_id
     FROM swap_requests s JOIN skill_posts p ON p.post_id = s.post_id
     WHERE s.swap_id = ?`,
    [swapId]);
  if (!swap) throw new HttpError(404, 'Request not found.');
  const allowedUser = status === 'cancelled' ? swap.requester_id : swap.owner_id;
  if (allowedUser !== req.user.user_id) throw new HttpError(403, 'You cannot make this change.');
  // Only a pending request can change.
  const result = await query(
    "UPDATE swap_requests SET status = ? WHERE swap_id = ? AND status = 'pending'",
    [status, swapId]);
  if (!result.affectedRows) throw new HttpError(409, 'This request was already updated.');
  notifySwapStatus(swapId, status);
  res.json({ message: `Request ${status}.` });
});

export default router;