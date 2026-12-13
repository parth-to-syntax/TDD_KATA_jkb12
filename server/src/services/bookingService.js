import { AppError } from '../utils/AppError.js';

export function createBookingService({ bookingRepository }) {
  return {
    async createBooking({ userId, eventId, seatIds }) {
      if (!eventId) {
        throw new AppError('eventId is required', 400);
      }
      if (!Array.isArray(seatIds) || seatIds.length === 0) {
        throw new AppError('At least one seat must be selected', 400);
      }
      const uniqueSeatIds = [...new Set(seatIds.map(String))];
      return bookingRepository.createBookingTransactional({
        userId,
        eventId,
        seatIds: uniqueSeatIds,
      });
    },

    async getUserBookings(userId) {
      return bookingRepository.findByUserId(userId);
    },

    async cancelBooking({ bookingId, userId }) {
      return bookingRepository.cancelBookingTransactional({ bookingId, userId });
    },
  };
}
