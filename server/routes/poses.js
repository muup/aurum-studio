import express from 'express';
import { queryAll, queryOne, runSql } from '../db/database.js';
import { auth } from '../middleware/auth.js';
import { fetchInstagramEmbed } from '../services/instagram.js';
import { categorizeAndAnalyzeImage, generatePoseSuggestions } from '../services/gemini.js';

const router = express.Router();

// GET all poses
router.get('/', async (req, res) => {
  try {
    const { category, mood, search } = req.query;
    let sql = 'SELECT * FROM poses WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (mood) {
      sql += ' AND mood = ?';
      params.push(mood);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
    }

    sql += ' ORDER BY created_at DESC';
    const poses = await queryAll(sql, params);
    res.json(poses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// AI Suggestion route
router.post('/ai-suggest', async (req, res) => {
  try {
    const { setting, people, occasion } = req.body;
    const suggestions = await generatePoseSuggestions({ setting, people, occasion });
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate AI suggestions' });
  }
});

// GET single pose
router.get('/:id', async (req, res) => {
  try {
    const pose = await queryOne('SELECT * FROM poses WHERE id = ?', [req.params.id]);
    if (!pose) {
      return res.status(404).json({ error: 'Pose not found' });
    }
    res.json(pose);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST create pose (with AI Auto-Categorization fallback/enhancement)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, image_url, category, mood, difficulty, tags, tips } = req.body;
    
    // Auto-categorize using AI if category/mood aren't provided
    let aiMeta = { category, mood, difficulty: difficulty || 'Easy', tips, tags };
    if (!category || category === 'Auto' || !mood) {
      const detected = await categorizeAndAnalyzeImage({ title, caption: description, image_url });
      aiMeta.category = category && category !== 'Auto' ? category : detected.category;
      aiMeta.mood = mood || detected.mood;
      aiMeta.difficulty = difficulty || detected.difficulty;
      aiMeta.tips = tips || detected.tips;
      aiMeta.tags = tags || detected.tags;
    }

    const id = await runSql(
      `INSERT INTO poses (title, description, image_url, category, mood, difficulty, tips, tags) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description || '', image_url || '', aiMeta.category, aiMeta.mood, aiMeta.difficulty, aiMeta.tips || '', aiMeta.tags || '']
    );

    const newPose = await queryOne('SELECT * FROM poses WHERE id = ?', [id]);
    res.status(201).json(newPose);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST import from Instagram with AI Auto-Categorization
router.post('/import-instagram', auth, async (req, res) => {
  try {
    const { url, category, mood } = req.body;
    
    const embedData = await fetchInstagramEmbed(url);
    
    // Run AI categorization on the imported post title/thumbnail
    const aiMeta = await categorizeAndAnalyzeImage({
      title: embedData.title,
      caption: `Imported from ${embedData.author_name || 'Instagram'}`,
      image_url: embedData.thumbnail_url
    });

    const finalCategory = (category && category !== 'Auto') ? category : aiMeta.category;
    const finalMood = (mood && mood !== 'Auto') ? mood : aiMeta.mood;
    
    const id = await runSql(
      `INSERT INTO poses (title, description, image_url, category, mood, difficulty, tips, tags, source, source_url) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        embedData.title || 'Instagram Import',
        `Imported from ${embedData.author_name || 'Instagram'}`,
        embedData.thumbnail_url || '',
        finalCategory,
        finalMood,
        aiMeta.difficulty,
        aiMeta.tips,
        aiMeta.tags,
        'Instagram',
        url
      ]
    );

    const newPose = await queryOne('SELECT * FROM poses WHERE id = ?', [id]);
    res.status(201).json(newPose);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
