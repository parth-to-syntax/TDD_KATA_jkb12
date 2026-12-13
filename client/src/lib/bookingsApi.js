import { apiRequest } from './api';

export async function createBooking({ eventId, seatIds }) {
  return apiRequest('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({ eventId, seatIds }),
  });
}

export async function fetchMyBookings() {
  const data = await apiRequest('/api/bookings/me', { method: 'GET' });
  return data.bookings || [];
}

export async function cancelBooking(bookingId) {
  return apiRequest(`/api/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
  });
}
