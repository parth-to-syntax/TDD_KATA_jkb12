import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAuthController } from '../src/controllers/authController.js';
import { authenticate, authorizeRoles } from '../src/middleware/authMiddleware.js';
import { createAuthRoutes } from '../src/routes/authRoutes.js';
import { createAuthService } from '../src/services/authService.js';

const JWT_SECRET = 'test-jwt-secret-key-for-vitest';

function createInMemoryUserRepository() {
  const users = [];
  let nextId = 1;

  return {
    users,
    async findByEmail(email) {
      const normalized = email.trim().toLowerCase();
      return users.find((u) => u.email.toLowerCase() === normalized) || null;
    },
    async findById(userId) {
      return users.find((u) => String(u.user_id) === String(userId)) || null;
    },
    async createUser({ name, email, passwordHash, role = 'USER' }) {
      const user = {
        user_id: String(nextId++),
        name,
        email: email.trim().toLowerCase(),
        password_hash: passwordHash,
        role,
        created_at: new Date().toISOString(),
      };
      users.push(user);
      return user;
    },
  };
}

function buildTestApp() {
  const userRepository = createInMemoryUserRepository();
  const authService = createAuthService({
    userRepository,
    jwtSecret: JWT_SECRET,
    jwtExpiresIn: '1h',
  });
  const authController = createAuthController({ authService });
  const authMiddleware = authenticate({ jwtSecret: JWT_SECRET, userRepository });

  const app = createApp({
    authRoutes: createAuthRoutes({
      authController,
      authMiddleware,
      loginLimiter: (_req, _res, next) => next(),
    }),
    corsOrigin: 'http://localhost:5173',
  });

  // Test-only admin-protected route for authorization tests
  app.get('/api/test/admin-only', authMiddleware, authorizeRoles('ADMIN'), (req, res) => {
    res.status(200).json({ ok: true, user: req.user });
  });

  return { app, userRepository };
}

describe('Authentication & Authorization (Phase 1)', () => {
  let app;
  let userRepository;

  beforeEach(() => {
    ({ app, userRepository } = buildTestApp());
  });

  describe('POST /api/auth/register', () => {
    it('registers a valid user with default role USER and hashes password with bcrypt', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user).toMatchObject({
        name: 'Test User',
        email: 'test@example.com',
        role: 'USER',
      });
      expect(res.body.user.password_hash).toBeUndefined();
      expect(res.body.user.password).toBeUndefined();
      expect(res.headers['set-cookie']).toBeDefined();

      const stored = await userRepository.findByEmail('test@example.com');
      expect(stored).not.toBeNull();
      expect(stored.password_hash).not.toBe('Password123!');
      const isBcryptHash = await bcrypt.compare('Password123!', stored.password_hash);
      expect(isBcryptHash).toBe(true);
    });

    it('rejects duplicate email case-insensitively with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Another User',
        email: 'TEST@EXAMPLE.COM',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.message).toMatch(/already/i);
    });

    it('rejects invalid email format with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'not-an-email',
        password: 'Password123!',
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeTruthy();
    });

    it('rejects missing required fields with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'test@example.com',
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeTruthy();
    });

    it('rejects weak password with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeTruthy();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      });
    });

    it('logs in with valid credentials and returns JWT with userId and role', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeTruthy();
      expect(res.body.user).toMatchObject({
        name: 'Test User',
        email: 'test@example.com',
        role: 'USER',
      });
      expect(res.body.user.password_hash).toBeUndefined();
      expect(res.headers['set-cookie']).toBeDefined();

      const decoded = jwt.verify(res.body.token, JWT_SECRET);
      expect(decoded.userId).toBe(res.body.user.user_id);
      expect(decoded.role).toBe('USER');
    });

    it('rejects incorrect password with 401 and generic message', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'WrongPassword1!',
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('rejects non-existent user with 401 and same generic message', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('rejects missing credentials with 400', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeTruthy();
    });
  });

  describe('GET /api/auth/me & JWT Authentication', () => {
    let token;
    let cookie;

    beforeEach(async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      });
      token = res.body.token;
      cookie = res.headers['set-cookie'];
    });

    it('returns authenticated user profile for valid Bearer JWT', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({
        name: 'Test User',
        email: 'test@example.com',
        role: 'USER',
      });
      expect(res.body.user.password_hash).toBeUndefined();
    });

    it('returns authenticated user profile for valid HttpOnly cookie', async () => {
      const res = await request(app).get('/api/auth/me').set('Cookie', cookie);

      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('test@example.com');
    });

    it('rejects invalid JWT with 401', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');

      expect(res.status).toBe(401);
    });

    it('rejects expired JWT with 401', async () => {
      const expiredToken = jwt.sign(
        { userId: '1', role: 'USER' },
        JWT_SECRET,
        { expiresIn: '-10s' }
      );

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(res.status).toBe(401);
    });

    it('rejects missing token with 401', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
    });
  });

  describe('Role-based Authorization', () => {
    it('rejects unauthenticated request to protected admin route with 401', async () => {
      const res = await request(app).get('/api/test/admin-only');
      expect(res.status).toBe(401);
    });

    it('rejects normal USER attempting admin access with 403', async () => {
      const registerRes = await request(app).post('/api/auth/register').send({
        name: 'Regular User',
        email: 'user@example.com',
        password: 'Password123!',
      });

      const res = await request(app)
        .get('/api/test/admin-only')
        .set('Authorization', `Bearer ${registerRes.body.token}`);

      expect(res.status).toBe(403);
    });

    it('allows ADMIN user to access admin-only route with 200', async () => {
      const passwordHash = await bcrypt.hash('Password123!', 10);
      const admin = await userRepository.createUser({
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash,
        role: 'ADMIN',
      });
      const adminToken = jwt.sign(
        { userId: admin.user_id, role: admin.role },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      const res = await request(app)
        .get('/api/test/admin-only')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.ok).toBe(true);
    });
  });
});
