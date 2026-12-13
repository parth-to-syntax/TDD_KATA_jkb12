import { AppError } from '../utils/AppError.js';

export function createSeatHoldService({ seatHoldRepository }) {
  return {
    async holdSeats({ userId, eventId, seatIds }) {
      if (!eventId) {
        throw new AppError('eventId is required', 400);
      }
      if (!Array.isArray(seatIds) || seatIds.length === 0) {
        throw new AppError('At least one seat must be selected', 400);
      }
      const uniqueSeatIds = [...new Set(seatIds.map(String))];
      return seatHoldRepository.holdSeatsTransactional({
        userId,
        eventId,
        seatIds: uniqueSeatIds,
      });
    },

    async getMyHolds(userId) {
      return seatHoldRepository.findActiveByUser(userId);
    },

    async releaseHold({ holdId, userId }) {
      return seatHoldRepository.releaseHold({ holdId, userId });
    },
  };
}
