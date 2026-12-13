import { Router } from 'express';

export function createEventRoutes({
  eventController,
  seatHoldController,
  authMiddleware,
  authorizeRoles,
}) {
  const router = Router();

  router.get('/', (req, res, next) => eventController.list(req, res, next));
  router.get('/search', (req, res, next) =>
    eventController.search(req, res, next)
  );
  router.get(
    '/admin/all',
    authMiddleware,
    authorizeRoles('ADMIN'),
    (req, res, next) => eventController.listAdmin(req, res, next)
  );
  router.get('/:id', (req, res, next) => eventController.getById(req, res, next));
  router.get('/:id/seats', (req, res, next) =>
    eventController.getById(req, res, next)
  );
  if (seatHoldController) {
    router.post('/:id/holds', authMiddleware, (req, res, next) =>
      seatHoldController.createHold(req, res, next)
    );
  }

  router.post(
    '/',
    authMiddleware,
    authorizeRoles('ADMIN'),
    (req, res, next) => eventController.create(req, res, next)
  );
  router.post(
    '/:id/seats',
    authMiddleware,
    authorizeRoles('ADMIN'),
    (req, res, next) => eventController.addSeats(req, res, next)
  );
  router.put(
    '/:id',
    authMiddleware,
    authorizeRoles('ADMIN'),
    (req, res, next) => eventController.update(req, res, next)
  );
  router.delete(
    '/:id',
    authMiddleware,
    authorizeRoles('ADMIN'),
    (req, res, next) => eventController.remove(req, res, next)
  );

  return router;
}
