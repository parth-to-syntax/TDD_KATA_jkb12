import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import pool, { checkDatabaseConnection } from './config/db.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CORS_ORIGIN,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'event-booking-server',
  });
});

app.get('/health/db', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      status: 'ok',
      database: 'connected',
    });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
    });
  }
});

async function startServer() {
  try {
    await checkDatabaseConnection();
    console.log('Connected to PostgreSQL database.');

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server: database connection check failed.');
    console.error(error.message);
    process.exit(1);
  }
}

startServer();
