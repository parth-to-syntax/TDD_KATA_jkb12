import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAuthController } from '../src/controllers/authController.js';
import { createBookingController } from '../src/controllers/bookingController.js';
import { createEventController } from '../src/controllers/eventController.js';
import { authenticate, authorizeRoles } from '../src/middleware/authMiddleware.js';
import { createAuthRoutes } from '../src/routes/authRoutes.js';
import { createBookingRoutes } from '../src/routes/bookingRoutes.js';
import { createEventRoutes } from '../src/routes/eventRoutes.js';
import { createAuthService } from '../src/services/authService.js';
import { createBookingService } from '../src/services/bookingService.js';
import { createEventService } from '../src/services/eventService.js';
import { AppError } from '../src/utils/AppError.js';

const JWT_SECRET = 'test-jwt-secret-bookings';

function createInMemoryStore() {
  const users = [
    { user_id: '1', name: 'Admin', email: 'admin@kata.in', role: 'ADMIN' },
    { user_id: '2', name: 'Aarav', email: 'aarav@kata.in', role: 'USER' },
    { user_id: '3', name: 'Diya', email: 'diya@kata.in', role: 'USER' },
  ];
  const futureDate = new Date(Date.now() + 10 * 86400000).toISOString();
  const events = [
    {
      event_id: '10',
      event_code: 'KATA-CON-10',
      name: 'Arijit Singh — Live in Ahmedabad',
      venue: 'Narendra Modi Stadium',
      city: 'Ahmedabad',
      category: 'Concert',
      venue_type: 'STADIUM',
      event_datetime: futureDate,
      price: '1500.00',
      total_seats: 4,
      available_seats: 4,
      status: 'ACTIVE',
    },
  ];
  const seats = [
    { seat_id: '101', event_id: '10', section_id: '1', row_label: 'A', seat_number: 1, seat_code: 'VIP-A01', price: '2400.00', status: 'AVAILABLE' },
    { seat_id: '102', event_id: '10', section_id: '1', row_label: 'A', seat_number: 2, seat_code: 'VIP-A02', price: '2400.00', status: 'AVAILABLE' },
    { seat_id: '103', event_id: '10', section_id: '1', row_label: 'A', seat_number: 3, seat_code: 'VIP-A03', price: '2400.00', status: 'AVAILABLE' },
    { seat_id: '104', event_id: '10', section_id: '1', row_label: 'A', seat_number: 4, seat_code: 'VIP-A04', price: '2400.00', status: 'AVAILABLE' },
  ];
  const bookings = [];

  const userRepository = {
    async findById(id) {
      return users.find((u) => u.user_id === String(id)) || null;
    },
    async findByEmail(email) {
      return users.find((u) => u.email === email) || null;
    },
  };

  const bookingRepository = {
    async createBookingTransactional({ userId, eventId, seatIds }) {
      const event = events.find((e) => e.event_id === String(eventId));
      if (!event) throw new AppError('Event not found', 404);
      if (new Date(event.event_datetime).getTime() <= Date.now()) {
        throw new AppError('Cannot book seats for past events', 400);
      }

      const targetSeats = seatIds.map((id) =>
        seats.find((s) => s.seat_id === String(id) && s.event_id === String(eventId))
      );

      if (targetSeats.some((s) => !s)) {
        throw new AppError('One or more selected seats do not exist for this event', 400);
      }

      if (targetSeats.some((s) => s.status !== 'AVAILABLE')) {
        throw new AppError('One or more selected seats are no longer available', 409);
      }

      targetSeats.forEach((s) => {
        s.status = 'BOOKED';
      });
      event.available_seats -= targetSeats.length;

      const totalPrice = targetSeats.reduce((sum, s) => sum + Number(s.price), 0);
      const booking = {
        booking_id: String(bookings.length + 1),
        user_id: String(userId),
        event_id: String(eventId),
        ticket_count: targetSeats.length,
        price_per_ticket: (totalPrice / targetSeats.length).toFixed(2),
        total_price: totalPrice.toFixed(2),
        status: 'CONFIRMED',
        booked_at: new Date().toISOString(),
        seats: targetSeats.map((s) => ({
          seat_id: s.seat_id,
          seat_code: s.seat_code,
          price: s.price,
        })),
      };
      bookings.push(booking);
      return booking;
    },

    async findByUserId(userId) {
      return bookings.filter((b) => b.user_id === String(userId));
    },

    async cancelBookingTransactional({ bookingId, userId }) {
      const booking = bookings.find((b) => b.booking_id === String(bookingId));
      if (!booking) throw new AppError('Booking not found', 404);
      if (booking.user_id !== String(userId)) {
        throw new AppError('You can only cancel your own bookings', 403);
      }
      if (booking.status === 'CANCELLED') {
        throw new AppError('Booking is already cancelled', 400);
      }

      const event = events.find((e) => e.event_id === booking.event_id);
      if (event && new Date(event.event_datetime).getTime() <= Date.now()) {
        throw new AppError('Cannot cancel booking after the event has started', 400);
      }

      booking.status = 'CANCELLED';
      for (const bs of booking.seats) {
        const seat = seats.find((s) => s.seat_id === bs.seat_id);
        if (seat) seat.status = 'AVAILABLE';
      }
      if (event) event.available_seats += booking.seats.length;
      return booking;
    },
  };

  return { userRepository, bookingRepository, events, seats };
}

function buildTestApp() {
  const store = createInMemoryStore();
  const authService = createAuthService({
    userRepository: store.userRepository,
    jwtSecret: JWT_SECRET,
  });
  const authController = createAuthController({ authService });
  const authMiddleware = authenticate({
    jwtSecret: JWT_SECRET,
    userRepository: store.userRepository,
  });

  const bookingService = createBookingService({
    bookingRepository: store.bookingRepository,
  });
  const bookingController = createBookingController({ bookingService });

  const eventService = createEventService({
    eventRepository: {
      findUpcoming: async () => store.events,
      searchUpcoming: async () => store.events,
      findById: async (id) => store.events.find((e) => e.event_id === String(id)) || null,
    },
  });
  const eventController = createEventController({ eventService });

  const app = createApp({
    authRoutes: createAuthRoutes({
      authController,
      authMiddleware,
      loginLimiter: (_req, _res, next) => next(),
    }),
    eventRoutes: createEventRoutes({
      eventController,
      authMiddleware,
      authorizeRoles,
    }),
    bookingRoutes: createBookingRoutes({
      bookingController,
      authMiddleware,
    }),
    corsOrigin: 'http://localhost:5173',
  });

  const user1Token = jwt.sign({ userId: '2', role: 'USER' }, JWT_SECRET, { expiresIn: '1h' });
  const user2Token = jwt.sign({ userId: '3', role: 'USER' }, JWT_SECRET, { expiresIn: '1h' });

  return { app, store, user1Token, user2Token };
}

describe('Transactional Booking & Cancellation API', () => {
  let app;
  let store;
  let user1Token;
  let user2Token;

  beforeEach(() => {
    ({ app, store, user1Token, user2Token } = buildTestApp());
  });

  it('books available seats and updates event availability', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: '10', seatIds: ['101', '102'] });

    expect(res.status).toBe(201);
    expect(res.body.booking.status).toBe('CONFIRMED');
    expect(res.body.booking.ticket_count).toBe(2);
    expect(store.events[0].available_seats).toBe(2);
  });

  it('prevents double booking of the same seat with 409', async () => {
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: '10', seatIds: ['101'] });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ eventId: '10', seatIds: ['101'] });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/no longer available/i);
  });

  it('handles concurrent booking requests so only one succeeds', async () => {
    const [res1, res2] = await Promise.all([
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ eventId: '10', seatIds: ['103'] }),
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ eventId: '10', seatIds: ['103'] }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });

  it('allows owner to cancel booking and releases seats', async () => {
    const bookRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: '10', seatIds: ['101', '102'] });

    const bookingId = bookRes.body.booking.booking_id;
    const cancelRes = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user1Token}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe('CANCELLED');
    expect(store.events[0].available_seats).toBe(4);
    expect(store.seats.find((s) => s.seat_id === '101').status).toBe('AVAILABLE');
  });

  it('rejects cancellation by another user with 403', async () => {
    const bookRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ eventId: '10', seatIds: ['101'] });

    const bookingId = bookRes.body.booking.booking_id;
    const cancelRes = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);

    expect(cancelRes.status).toBe(403);
  });
});
