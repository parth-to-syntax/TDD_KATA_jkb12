import 'dotenv/config';
import { rateLimit } from 'express-rate-limit';
import { createApp } from './app.js';
import pool, { checkDatabaseConnection } from './config/db.js';
import { createAuthController } from './controllers/authController.js';
import { authenticate } from './middleware/authMiddleware.js';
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

const app = createApp({
  authRoutes,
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
