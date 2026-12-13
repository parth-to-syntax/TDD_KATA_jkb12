export function createSeatHoldController({ seatHoldService }) {
  return {
    async createHold(req, res, next) {
      try {
        const result = await seatHoldService.holdSeats({
          userId: req.user.user_id,
          eventId: req.params.id,
          seatIds: req.body?.seatIds,
        });
        res.status(201).json({
          message: 'Seats held for 10 minutes',
          ...result,
        });
      } catch (error) {
        next(error);
      }
    },

    async listMyHolds(req, res, next) {
      try {
        const holds = await seatHoldService.getMyHolds(req.user.user_id);
        res.status(200).json({ holds });
      } catch (error) {
        next(error);
      }
    },

    async releaseHold(req, res, next) {
      try {
        const result = await seatHoldService.releaseHold({
          holdId: req.params.id,
          userId: req.user.user_id,
        });
        res.status(200).json({
          message: 'Seat hold released',
          ...result,
        });
      } catch (error) {
        next(error);
      }
    },
  };
}
