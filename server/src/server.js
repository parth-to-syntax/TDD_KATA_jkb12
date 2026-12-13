import 'dotenv/config';
import { rateLimit } from 'express-rate-limit';
import { createApp } from './app.js';
import pool, { checkDatabaseConnection } from './config/db.js';
import { createAuthController } from './controllers/authController.js';
import { authenticate, authorizeRoles } from './middleware/authMiddleware.js';
import { createBookingController } from './controllers/bookingController.js';
import { createBookingRepository } from './repositories/bookingRepository.js';
import { createBookingRoutes } from './routes/bookingRoutes.js';
import { createBookingService } from './services/bookingService.js';
import { createEventController } from './controllers/eventController.js';
import { createEventRepository } from './repositories/eventRepository.js';
import { createEventRoutes } from './routes/eventRoutes.js';
import { createEventService } from './services/eventService.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createAuthRoutes } from './routes/authRoutes.js';
import { createAuthService } from './services/authService.js';

const PORT = process.env.PORT || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

const userRepository = createUserRepository({ pool });
const authService = createAuthService({
  userRepository,
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: JWT_EXPIRES_IN,
});
const authController = createAuthController({ authService });
const authMiddleware = authenticate({ jwtSecret: JWT_SECRET, userRepository });

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
});

const authRoutes = createAuthRoutes({
  authController,
  authMiddleware,
  loginLimiter,
});

const eventRepository = createEventRepository({ pool });
const eventService = createEventService({ eventRepository });
const eventController = createEventController({ eventService });
const eventRoutes = createEventRoutes({
  eventController,
  authMiddleware,
  authorizeRoles,
});

const bookingRepository = createBookingRepository({ pool });
const bookingService = createBookingService({ bookingRepository });
const bookingController = createBookingController({ bookingService });
const bookingRoutes = createBookingRoutes({
  bookingController,
  authMiddleware,
});

const app = createApp({
  authRoutes,
  eventRoutes,
  bookingRoutes,
  pool,
  corsOrigin: CORS_ORIGIN,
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
