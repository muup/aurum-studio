import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

import express from 'express';
import cors from 'cors';
import { getDb } from './db/database.js';

import posesRoutes from './routes/poses.js';
import bookmarksRoutes from './routes/bookmarks.js';

const app = express();
const PORT = process.env.PORT || 3001;

// CORS — allow both local dev and production frontend
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:4173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Pose-only Routes
app.use('/api/poses', posesRoutes);
app.use('/api/bookmarks', bookmarksRoutes);

// Health check endpoint
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'Aurum Male Pose API', timestamp: new Date().toISOString() }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong' });
});

async function startServer() {
  try {
    await getDb();
    app.listen(PORT, () => {
      console.log(`🚀 Aurum Male Pose API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
