import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAuthController } from '../src/controllers/authController.js';
import { createEventController } from '../src/controllers/eventController.js';
import { authenticate, authorizeRoles } from '../src/middleware/authMiddleware.js';
import { createAuthRoutes } from '../src/routes/authRoutes.js';
import { createEventRoutes } from '../src/routes/eventRoutes.js';
import { createAuthService } from '../src/services/authService.js';
import { createEventService } from '../src/services/eventService.js';

const JWT_SECRET = 'test-jwt-secret-key-for-events';

function createInMemoryUserRepository() {
  const users = [
    {
      user_id: '1',
      name: 'Admin User',
      email: 'admin@example.com',
      password_hash: 'hashed',
      role: 'ADMIN',
      created_at: new Date().toISOString(),
    },
    {
      user_id: '2',
      name: 'Regular User',
      email: 'user@example.com',
      password_hash: 'hashed',
      role: 'USER',
      created_at: new Date().toISOString(),
    },
  ];
  return {
    async findByEmail(email) {
      return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
    },
    async findById(id) {
      return users.find((u) => String(u.user_id) === String(id)) || null;
    },
    async createUser(data) {
      const user = { user_id: String(users.length + 1), ...data, created_at: new Date().toISOString() };
      users.push(user);
      return user;
    },
  };
}

function createInMemoryEventRepository() {
  const events = [];
  let nextId = 1;

  return {
    events,
    async findUpcoming() {
      const now = Date.now();
      return events
        .filter((e) => new Date(e.event_datetime).getTime() >= now)
        .sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime));
    },
    async searchUpcoming(filters) {
      const now = Date.now();
      return events
        .filter((e) => new Date(e.event_datetime).getTime() >= now)
        .filter((e) => {
          if (filters.q) {
            const q = filters.q.toLowerCase();
            const match =
              e.name.toLowerCase().includes(q) ||
              e.venue.toLowerCase().includes(q) ||
              e.category.toLowerCase().includes(q);
            if (!match) return false;
          }
          if (filters.venue && !e.venue.toLowerCase().includes(filters.venue.toLowerCase())) {
            return false;
          }
          if (filters.category && e.category.toLowerCase() !== filters.category.toLowerCase()) {
            return false;
          }
          if (filters.startDate && new Date(e.event_datetime) < new Date(filters.startDate)) {
            return false;
          }
          if (filters.endDate && new Date(e.event_datetime) > new Date(filters.endDate)) {
            return false;
          }
          if (filters.minPrice !== undefined && Number(e.price) < filters.minPrice) {
            return false;
          }
          if (filters.maxPrice !== undefined && Number(e.price) > filters.maxPrice) {
            return false;
          }
          return true;
        })
        .sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime));
    },
    async findById(id) {
      return events.find((e) => String(e.event_id) === String(id)) || null;
    },
    async findByCode(code) {
      return events.find((e) => e.event_code.toLowerCase() === code.toLowerCase()) || null;
    },
    async createEvent(data) {
      const created = {
        event_id: String(nextId++),
        ...data,
        created_at: new Date().toISOString(),
      };
      events.push(created);
      return created;
    },
    async updateEvent(id, data) {
      const idx = events.findIndex((e) => String(e.event_id) === String(id));
      if (idx === -1) return null;
      events[idx] = { ...events[idx], ...data };
      return events[idx];
    },
    async deleteEvent(id) {
      const idx = events.findIndex((e) => String(e.event_id) === String(id));
      if (idx === -1) return null;
      const [removed] = events.splice(idx, 1);
      return removed;
    },
  };
}

function buildTestApp() {
  const userRepository = createInMemoryUserRepository();
  const eventRepository = createInMemoryEventRepository();
  const authService = createAuthService({ userRepository, jwtSecret: JWT_SECRET });
  const authController = createAuthController({ authService });
  const authMiddleware = authenticate({ jwtSecret: JWT_SECRET, userRepository });

  const eventService = createEventService({ eventRepository });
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
    corsOrigin: 'http://localhost:5173',
  });

  const adminToken = jwt.sign({ userId: '1', role: 'ADMIN' }, JWT_SECRET, { expiresIn: '1h' });
  const userToken = jwt.sign({ userId: '2', role: 'USER' }, JWT_SECRET, { expiresIn: '1h' });

  return { app, eventRepository, adminToken, userToken };
}

describe('Events API', () => {
  let app;
  let eventRepository;
  let adminToken;
  let userToken;

  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(() => {
    ({ app, eventRepository, adminToken, userToken } = buildTestApp());
  });

  describe('POST /api/events (ADMIN)', () => {
    it('creates an event when authenticated as ADMIN', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-101',
          name: 'Midnight Symphony',
          venue: 'Symphony Hall, Chicago',
          category: 'Concerts',
          event_datetime: futureDate,
          price: 95,
          total_seats: 200,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        event_code: 'EVT-101',
        name: 'Midnight Symphony',
        available_seats: 200,
      });
    });

    it('rejects unauthenticated request with 401', async () => {
      const res = await request(app).post('/api/events').send({
        event_code: 'EVT-101',
        name: 'Midnight Symphony',
        venue: 'Chicago',
        category: 'Concerts',
        event_datetime: futureDate,
        price: 95,
        total_seats: 200,
      });
      expect(res.status).toBe(401);
    });

    it('rejects regular USER with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          event_code: 'EVT-101',
          name: 'Midnight Symphony',
          venue: 'Chicago',
          category: 'Concerts',
          event_datetime: futureDate,
          price: 95,
          total_seats: 200,
        });
      expect(res.status).toBe(403);
    });

    it('rejects duplicate event_code with 409', async () => {
      await eventRepository.createEvent({
        event_code: 'EVT-101',
        name: 'Existing Event',
        venue: 'Chicago',
        category: 'Concerts',
        event_datetime: futureDate,
        price: 50,
        total_seats: 100,
        available_seats: 100,
      });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-101',
          name: 'Duplicate Event',
          venue: 'Chicago',
          category: 'Concerts',
          event_datetime: futureDate,
          price: 60,
          total_seats: 100,
        });
      expect(res.status).toBe(409);
    });

    it('rejects invalid price, seat count, or past date with 400', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'EVT-BAD',
          name: 'Bad Event',
          venue: 'Chicago',
          category: 'Concerts',
          event_datetime: pastDate,
          price: -10,
          total_seats: 0,
        });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events & GET /api/events/search (Public)', () => {
    beforeEach(async () => {
      await eventRepository.createEvent({
        event_code: 'EVT-1',
        name: 'Neon Jazz Night',
        venue: 'Blue Note, Austin',
        category: 'Concerts',
        event_datetime: futureDate,
        price: 65,
        total_seats: 100,
        available_seats: 40,
      });
      await eventRepository.createEvent({
        event_code: 'EVT-2',
        name: 'Clay Court Finals',
        venue: 'National Tennis Center, NY',
        category: 'Sports',
        event_datetime: futureDate,
        price: 150,
        total_seats: 500,
        available_seats: 0,
      });
      await eventRepository.createEvent({
        event_code: 'EVT-PAST',
        name: 'Past Event',
        venue: 'Old Hall',
        category: 'Theatre',
        event_datetime: pastDate,
        price: 30,
        total_seats: 50,
        available_seats: 10,
      });
    });

    it('returns only upcoming events from GET /api/events', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.some((e) => e.event_code === 'EVT-PAST')).toBe(false);
    });

    it('filters by keyword, category, venue, and price range', async () => {
      const res = await request(app)
        .get('/api/events/search')
        .query({ q: 'jazz', category: 'Concerts', maxPrice: 100 });

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].event_code).toBe('EVT-1');
    });

    it('rejects invalid price query parameters with 400', async () => {
      const res = await request(app)
        .get('/api/events/search')
        .query({ minPrice: 'abc' });

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id (ADMIN)', () => {
    let createdId;

    beforeEach(async () => {
      const created = await eventRepository.createEvent({
        event_code: 'EVT-EDIT',
        name: 'Original Title',
        venue: 'Chicago',
        category: 'Theatre',
        event_datetime: futureDate,
        price: 80,
        total_seats: 120,
        available_seats: 120,
      });
      createdId = created.event_id;
    });

    it('updates an event as ADMIN', async () => {
      const res = await request(app)
        .put(`/api/events/${createdId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Title', price: 95 });

      expect(res.status).toBe(200);
      expect(res.body.event.name).toBe('Updated Title');
      expect(res.body.event.price).toBe(95);
    });

    it('deletes an event as ADMIN', async () => {
      const res = await request(app)
        .delete(`/api/events/${createdId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(await eventRepository.findById(createdId)).toBeNull();
    });

    it('returns 404 when deleting non-existent event', async () => {
      const res = await request(app)
        .delete('/api/events/9999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});
