import { Router } from 'express';

export function createCouponRoutes({ couponService, authMiddleware }) {
  const router = Router();
  router.use(authMiddleware);

  router.post('/validate', async (req, res, next) => {
    try {
      const { code, subtotalPaise } = req.body ?? {};
      const result = await couponService.validateCoupon({
        code,
        userId: req.user.user_id,
        subtotalPaise: Number(subtotalPaise || 0),
      });
      res.status(200).json({
        valid: true,
        coupon: {
          code: result.coupon.code,
          description: result.coupon.description,
          discount_type: result.coupon.discount_type,
        },
        discountPaise: result.discountPaise,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
