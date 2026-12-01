import express from 'express';
import cors from 'cors';
import pool from './db/db.js';
import authRouter from './modules/auth/auth.routes.js';
import adminRouter from './modules/admin/admin.routes.js';
import requestsRouter from './modules/requests/requests.routes.js';

const app = express();

// 1. Setup CORS correctly at the top
app.use(cors({
  origin: [
    'http://localhost:5174',
    'https://desk.reyhanahamza.com'
  ],
  credentials: true
}));

// 2. Setup JSON parsing
app.use(express.json());

// 3. Health check route
app.get('/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT now() AS time');
    res.json({ status: 'ok', dbTime: result.rows[0].time });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', message: 'Database unreachable' });
  }
});

// 4. Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/requests', requestsRouter);

// 5. Start the server
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));