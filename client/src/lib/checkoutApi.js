import { apiRequest } from './api';

export function formatPaise(paise) {
  const rupees = Number(paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export async function holdSeats(eventId, seatIds) {
  return apiRequest(`/api/events/${eventId}/holds`, {
    method: 'POST',
    body: JSON.stringify({ seatIds }),
  });
}

export async function fetchMyHolds() {
  const data = await apiRequest('/api/holds/me', { method: 'GET' });
  return data.holds || [];
}

export async function releaseHold(holdId) {
  return apiRequest(`/api/holds/${holdId}`, { method: 'DELETE' });
}

export async function validateCoupon(code, subtotalPaise) {
  return apiRequest('/api/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotalPaise }),
  });
}

export async function fetchCheckoutQuote({ eventId, couponCode, offerCode }) {
  return apiRequest('/api/checkout/quote', {
    method: 'POST',
    body: JSON.stringify({ eventId, couponCode, offerCode }),
  });
}

export async function confirmCheckout({ eventId, couponCode, offerCode }) {
  return apiRequest('/api/checkout/confirm', {
    method: 'POST',
    body: JSON.stringify({ eventId, couponCode, offerCode }),
  });
}
