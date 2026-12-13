export function createBookingController({ bookingService }) {
  return {
    async create(req, res, next) {
      try {
        const booking = await bookingService.createBooking({
          userId: req.user.user_id,
          eventId: req.body?.eventId,
          seatIds: req.body?.seatIds,
        });
        res.status(201).json({
          message: 'Booking confirmed',
          booking,
        });
      } catch (error) {
        next(error);
      }
    },

    async listMine(req, res, next) {
      try {
        const bookings = await bookingService.getUserBookings(req.user.user_id);
        res.status(200).json({ bookings });
      } catch (error) {
        next(error);
      }
    },

    async cancel(req, res, next) {
      try {
        const booking = await bookingService.cancelBooking({
          bookingId: req.params.id,
          userId: req.user.user_id,
        });
        res.status(200).json({
          message: 'Booking cancelled and seats released',
          booking,
        });
      } catch (error) {
        next(error);
      }
    },
  };
}
