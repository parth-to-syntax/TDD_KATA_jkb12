import { Router } from 'express';

export function createAdminRoutes({
  couponService,
  paymentOfferService,
  taxRepository,
  authMiddleware,
  authorizeRoles,
}) {
  const router = Router();
  router.use(authMiddleware, authorizeRoles('ADMIN'));

  // Coupons
  router.get('/coupons', async (_req, res, next) => {
    try {
      const coupons = await couponService.listCoupons();
      res.status(200).json({ coupons });
    } catch (error) {
      next(error);
    }
  });

  router.post('/coupons', async (req, res, next) => {
    try {
      const coupon = await couponService.createCoupon(req.body);
      res.status(201).json({ coupon });
    } catch (error) {
      next(error);
    }
  });

  router.put('/coupons/:id', async (req, res, next) => {
    try {
      const coupon = await couponService.updateCoupon(req.params.id, req.body);
      res.status(200).json({ coupon });
    } catch (error) {
      next(error);
    }
  });

  // Payment Offers
  router.get('/payment-offers', async (_req, res, next) => {
    try {
      const offers = await paymentOfferService.listAllOffers();
      res.status(200).json({ offers });
    } catch (error) {
      next(error);
    }
  });

  router.post('/payment-offers', async (req, res, next) => {
    try {
      const offer = await paymentOfferService.createOffer(req.body);
      res.status(201).json({ offer });
    } catch (error) {
      next(error);
    }
  });

  router.put('/payment-offers/:id', async (req, res, next) => {
    try {
      const offer = await paymentOfferService.updateOffer(req.params.id, req.body);
      res.status(200).json({ offer });
    } catch (error) {
      next(error);
    }
  });

  // Tax Settings
  router.get('/tax-settings', async (_req, res, next) => {
    try {
      const settings = await taxRepository.getDefaultSettings();
      res.status(200).json({ settings });
    } catch (error) {
      next(error);
    }
  });

  router.put('/tax-settings', async (req, res, next) => {
    try {
      const settings = await taxRepository.updateDefaultSettings(req.body);
      res.status(200).json({ settings });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
