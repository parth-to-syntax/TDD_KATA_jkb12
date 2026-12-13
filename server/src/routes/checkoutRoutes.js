import { Router } from 'express';

export function createCheckoutRoutes({ checkoutController, authMiddleware }) {
  const router = Router();
  router.use(authMiddleware);

  router.post('/quote', (req, res, next) =>
    checkoutController.quote(req, res, next)
  );
  router.post('/confirm', (req, res, next) =>
    checkoutController.confirm(req, res, next)
  );

  return router;
}
