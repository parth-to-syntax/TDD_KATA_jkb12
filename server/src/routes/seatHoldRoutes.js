import { Router } from 'express';

export function createSeatHoldRoutes({ seatHoldController, authMiddleware }) {
  const router = Router();

  router.use(authMiddleware);

  router.get('/me', (req, res, next) =>
    seatHoldController.listMyHolds(req, res, next)
  );
  router.delete('/:id', (req, res, next) =>
    seatHoldController.releaseHold(req, res, next)
  );

  return router;
}
