import { Router } from 'express';
import { query } from '../db.js';
import { requireLogin } from '../auth.js';

const router = Router();
router.use(requireLogin);

// The 20 newest notifications of the logged-in user, plus the unread count.
router.get('/', async (req, res) => {
  const items = await query(
    `SELECT notification_id, message, is_read, created_at
     FROM notifications WHERE user_id = ?
     ORDER BY notification_id DESC LIMIT 20`,
    [req.user.user_id]);
  const [{ unread }] = await query(
    'SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = 0',
    [req.user.user_id]);
  res.json({ unread, items });
});

router.post('/read-all', async (req, res) => {
  await query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [req.user.user_id]);
  res.json({ message: 'All notifications marked as read.' });
});

export default router;