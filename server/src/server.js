import 'dotenv/config';
import { rateLimit } from 'express-rate-limit';
import { createApp } from './app.js';
import pool, { checkDatabaseConnection } from './config/db.js';
import { createAuthController } from './controllers/authController.js';
import { createBookingController } from './controllers/bookingController.js';
import { createCheckoutController } from './controllers/checkoutController.js';
import { createEventController } from './controllers/eventController.js';
import { createSeatHoldController } from './controllers/seatHoldController.js';
import { authenticate, authorizeRoles } from './middleware/authMiddleware.js';
import { createBookingRepository } from './repositories/bookingRepository.js';
import { createCouponRepository } from './repositories/couponRepository.js';
import { createEventRepository } from './repositories/eventRepository.js';
import { createPaymentOfferRepository } from './repositories/paymentOfferRepository.js';
import { createSeatHoldRepository } from './repositories/seatHoldRepository.js';
import { createTaxRepository } from './repositories/taxRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createAdminRoutes } from './routes/adminRoutes.js';
import { createAuthRoutes } from './routes/authRoutes.js';
import { createBookingRoutes } from './routes/bookingRoutes.js';
import { createCheckoutRoutes } from './routes/checkoutRoutes.js';
import { createCouponRoutes } from './routes/couponRoutes.js';
import { createEventRoutes } from './routes/eventRoutes.js';
import { createSeatHoldRoutes } from './routes/seatHoldRoutes.js';
import { createAuthService } from './services/authService.js';
import { createBookingService } from './services/bookingService.js';
import { createCheckoutService } from './services/checkoutService.js';
import { createCouponService } from './services/couponService.js';
import { createEventService } from './services/eventService.js';
import { createPaymentOfferService } from './services/paymentOfferService.js';
import { createSeatHoldService } from './services/seatHoldService.js';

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
  windowMs: 15 * 60 * 1000,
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

const seatHoldRepository = createSeatHoldRepository({ pool });
const seatHoldService = createSeatHoldService({ seatHoldRepository });
const seatHoldController = createSeatHoldController({ seatHoldService });
const seatHoldRoutes = createSeatHoldRoutes({
  seatHoldController,
  authMiddleware,
});

const eventRepository = createEventRepository({ pool });
const eventService = createEventService({ eventRepository });
const eventController = createEventController({ eventService });
const eventRoutes = createEventRoutes({
  eventController,
  seatHoldController,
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

const couponRepository = createCouponRepository({ pool });
const couponService = createCouponService({ couponRepository });
const couponRoutes = createCouponRoutes({ couponService, authMiddleware });

const paymentOfferRepository = createPaymentOfferRepository({ pool });
const paymentOfferService = createPaymentOfferService({ paymentOfferRepository });

const taxRepository = createTaxRepository({ pool });

const checkoutService = createCheckoutService({
  pool,
  seatHoldRepository,
  couponService,
  paymentOfferService,
  taxRepository,
});
const checkoutController = createCheckoutController({ checkoutService });
const checkoutRoutes = createCheckoutRoutes({
  checkoutController,
  authMiddleware,
});

const adminRoutes = createAdminRoutes({
  couponService,
  paymentOfferService,
  taxRepository,
  authMiddleware,
  authorizeRoles,
});

const app = createApp({
  authRoutes,
  eventRoutes,
  bookingRoutes,
  seatHoldRoutes,
  couponRoutes,
  checkoutRoutes,
  adminRoutes,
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
