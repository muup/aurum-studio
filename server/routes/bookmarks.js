import express from 'express';
import { queryAll, queryOne, runSql } from '../db/database.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user?.id || req.userId;
    const bookmarks = await queryAll(`
      SELECT b.id as bookmark_id, b.created_at as bookmarked_at, p.* 
      FROM bookmarks b 
      JOIN poses p ON b.pose_id = p.id 
      WHERE b.user_id = ? 
      ORDER BY b.created_at DESC
    `, [userId]);
    res.json(bookmarks);
  } catch (error) {
    console.error('Bookmarks GET error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:poseId', auth, async (req, res) => {
  try {
    const poseId = req.params.poseId;
    const userId = req.user?.id || req.userId;

    const existing = await queryOne('SELECT id FROM bookmarks WHERE pose_id = ? AND user_id = ?', [poseId, userId]);

    if (existing) {
      await runSql('DELETE FROM bookmarks WHERE id = ?', [existing.id]);
      res.json({ bookmarked: false });
    } else {
      await runSql('INSERT INTO bookmarks (pose_id, user_id) VALUES (?, ?)', [poseId, userId]);
      res.json({ bookmarked: true });
    }
  } catch (error) {
    console.error('Bookmarks POST error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
