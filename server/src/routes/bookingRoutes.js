import { Router } from 'express';

export function createBookingRoutes({ bookingController, authMiddleware }) {
  const router = Router();

  router.use(authMiddleware);

  router.post('/', (req, res, next) => bookingController.create(req, res, next));
  router.get('/me', (req, res, next) => bookingController.listMine(req, res, next));
  router.patch('/:id/cancel', (req, res, next) =>
    bookingController.cancel(req, res, next)
  );
  router.post('/:id/cancel', (req, res, next) =>
    bookingController.cancel(req, res, next)
  );

  return router;
}
