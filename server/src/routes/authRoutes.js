import { Router } from 'express';

export function createAuthRoutes({ authController, authMiddleware, loginLimiter }) {
  const router = Router();

  router.post('/register', (req, res, next) =>
    authController.register(req, res, next)
  );
  router.post('/login', loginLimiter, (req, res, next) =>
    authController.login(req, res, next)
  );
  router.post('/logout', (req, res, next) =>
    authController.logout(req, res, next)
  );
  router.get('/me', authMiddleware, (req, res, next) =>
    authController.me(req, res, next)
  );

  return router;
}
