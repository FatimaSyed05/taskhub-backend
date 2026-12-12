// 1. Sab se pehle environment variables load karein
require('dotenv').config();

// 2. Database connection aur dependencies
const pool = require('./db');
const express = require('express');
const cors = require('cors');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : [],
  credentials: true
}));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hostname: os.hostname(),
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// DATABASE INITIALIZATION (Table Creation)
// Yeh code server start hote hi ek baar chalega
// ==========================================
pool.query(`
  CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_done BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`)
  .then(() => console.log('✅ Tasks table is ready in PostgreSQL!'))
  .catch(err => console.error('❌ Error creating tasks table:', err));
// ==========================================
// 1. GET ALL TASKS
// ==========================================
app.get('/api/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ==========================================
// 2. POST CREATE A NEW TASK
// ==========================================
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description } = req.body;
    
    // Validation: Title zaroori hai
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title, description || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ==========================================
// 3. PATCH TOGGLE TASK DONE STATUS
// ==========================================
app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { is_done } = req.body;

    const result = await pool.query(
      'UPDATE tasks SET is_done = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [is_done, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ==========================================
// 4. DELETE A TASK
// ==========================================
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully', task: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Server Start
app.listen(PORT, () => {
  console.log(`🚀 TaskHub API running on port ${PORT}`);
  console.log(`Hostname: ${os.hostname()}`);
});