import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';

// Load local environment variables for API keys and config.
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('learning_platform.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    preferences TEXT, -- JSON string
    cognitive_twin TEXT -- JSON string for learning patterns
  );

  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    lesson_id TEXT,
    score INTEGER,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    metrics TEXT -- JSON string for attention, time spent, etc.
  );
`);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const VITE_HMR_PORT = Number(process.env.VITE_HMR_PORT || 24678);

  app.use(express.json());

  // API Routes
  app.get('/api/user/:id', (req, res) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (user) {
      res.json({
        ...user,
        preferences: JSON.parse(user.preferences || '{}'),
        cognitive_twin: JSON.parse(user.cognitive_twin || '{}')
      });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  });

  app.post('/api/user', (req, res) => {
    const { id, name, preferences, cognitive_twin } = req.body;
    const stmt = db.prepare('INSERT OR REPLACE INTO users (id, name, preferences, cognitive_twin) VALUES (?, ?, ?, ?)');
    stmt.run(id, name, JSON.stringify(preferences), JSON.stringify(cognitive_twin));
    res.json({ success: true });
  });

  app.get('/api/progress/:userId', (req, res) => {
    const progress = db.prepare('SELECT * FROM progress WHERE user_id = ? ORDER BY completed_at DESC').all(req.params.userId);
    res.json(progress.map(p => ({
      ...p,
      metrics: JSON.parse(p.metrics || '{}')
    })));
  });

  app.post('/api/progress', (req, res) => {
    const { userId, lessonId, score, metrics } = req.body;
    const stmt = db.prepare('INSERT INTO progress (user_id, lesson_id, score, metrics) VALUES (?, ?, ?, ?)');
    stmt.run(userId, lessonId, score, JSON.stringify(metrics));
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { port: VITE_HMR_PORT }
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
