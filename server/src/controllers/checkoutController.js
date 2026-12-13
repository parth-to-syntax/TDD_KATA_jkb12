export function createCheckoutController({ checkoutService }) {
  return {
    async quote(req, res, next) {
      try {
        const result = await checkoutService.getQuote({
          userId: req.user.user_id,
          eventId: req.body?.eventId,
          couponCode: req.body?.couponCode,
          offerCode: req.body?.offerCode,
        });
        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    },

    async confirm(req, res, next) {
      try {
        const result = await checkoutService.confirmCheckout({
          userId: req.user.user_id,
          eventId: req.body?.eventId,
          couponCode: req.body?.couponCode,
          offerCode: req.body?.offerCode,
        });
        res.status(201).json({
          message: 'Booking confirmed',
          ...result,
        });
      } catch (error) {
        next(error);
      }
    },
  };
}
