import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorMiddleware.js';

function parseAllowedOrigins(corsOrigin) {
  if (!corsOrigin) return ['http://localhost:5173'];
  return corsOrigin
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function createApp({
  authRoutes,
  eventRoutes,
  bookingRoutes,
  seatHoldRoutes,
  couponRoutes,
  checkoutRoutes,
  adminRoutes,
  pool,
  corsOrigin,
}) {
  const app = express();
  const allowedOrigins = parseAllowedOrigins(corsOrigin);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'event-booking-server',
    });
  });

  app.get('/health/db', async (_req, res) => {
    if (!pool) {
      return res.status(503).json({
        status: 'error',
        database: 'disconnected',
      });
    }
    try {
      await pool.query('SELECT 1');
      return res.status(200).json({
        status: 'ok',
        database: 'connected',
      });
    } catch (error) {
      console.error('Database health check failed:', error.message);
      return res.status(503).json({
        status: 'error',
        database: 'disconnected',
      });
    }
  });

  app.use('/api/auth', authRoutes);
  if (eventRoutes) {
    app.use('/api/events', eventRoutes);
  }
  if (bookingRoutes) {
    app.use('/api/bookings', bookingRoutes);
  }
  if (seatHoldRoutes) {
    app.use('/api/holds', seatHoldRoutes);
  }
  if (couponRoutes) {
    app.use('/api/coupons', couponRoutes);
  }
  if (checkoutRoutes) {
    app.use('/api/checkout', checkoutRoutes);
  }
  if (adminRoutes) {
    app.use('/api/admin', adminRoutes);
  }

  app.use(errorHandler);

  return app;
}
