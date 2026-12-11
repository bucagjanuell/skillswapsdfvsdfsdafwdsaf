import { Router } from 'express';
import { query } from '../db.js';
import { requireLogin } from '../auth.js';

const router = Router();
router.use(requireLogin);

router.get('/', async (req, res) => {
  res.json(await query(
    `SELECT u.user_id, u.full_name, u.program, u.bio, COUNT(p.post_id) AS open_posts
     FROM users u
     LEFT JOIN skill_posts p ON p.user_id = u.user_id AND p.status = 'open'
     WHERE u.role = 'instructor'
     GROUP BY u.user_id, u.full_name, u.program, u.bio
     ORDER BY u.full_name`));
});

export default router;