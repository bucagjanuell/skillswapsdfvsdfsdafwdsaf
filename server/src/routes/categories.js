import { Router } from 'express';
import { query } from '../db.js';
import { requireAdmin, requireLogin } from '../auth.js';
import { HttpError, id, text } from '../helpers.js';

const router = Router();
router.use(requireLogin);

router.get('/', async (req, res) => {
  res.json(await query(
    `SELECT c.category_id, c.name, COUNT(p.post_id) AS post_count
     FROM categories c LEFT JOIN skill_posts p ON p.category_id = c.category_id
     GROUP BY c.category_id, c.name ORDER BY c.name`));
});

// Turns database errors into messages a person can understand.
async function save(sql, params) {
  try {
    return await query(sql, params);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'That category already exists.');
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new HttpError(409, 'Move or delete the posts in this category first.');
    }
    throw error;
  }
}

router.post('/', requireAdmin, async (req, res) => {
  const result = await save('INSERT INTO categories (name) VALUES (?)', [text(req.body?.name, 'Name', 60)]);
  res.status(201).json({ category_id: result.insertId });
});

router.put('/:categoryId', requireAdmin, async (req, res) => {
  const result = await save('UPDATE categories SET name = ? WHERE category_id = ?',
    [text(req.body?.name, 'Name', 60), id(req.params.categoryId)]);
  if (!result.affectedRows) throw new HttpError(404, 'Category not found.');
  res.json({ message: 'Category renamed.' });
});

router.delete('/:categoryId', requireAdmin, async (req, res) => {
  const result = await save('DELETE FROM categories WHERE category_id = ?', [id(req.params.categoryId)]);
  if (!result.affectedRows) throw new HttpError(404, 'Category not found.');
  res.json({ message: 'Category deleted.' });
});

export default router;