import { apiRequest } from './api';

export async function fetchUpcomingEvents() {
  const data = await apiRequest('/api/events', { method: 'GET' });
  return data.events || [];
}

export async function searchEvents({ q, venue, category, startDate, endDate } = {}) {
  const params = new URLSearchParams();
  if (q?.trim()) params.set('q', q.trim());
  if (venue?.trim()) params.set('venue', venue.trim());
  if (category && category !== 'All') params.set('category', category);
  if (startDate) params.set('startDate', new Date(`${startDate}T00:00:00`).toISOString());
  if (endDate) params.set('endDate', new Date(`${endDate}T23:59:59`).toISOString());

  const queryString = params.toString();
  const path = queryString ? `/api/events/search?${queryString}` : '/api/events';
  const data = await apiRequest(path, { method: 'GET' });
  return data.events || [];
}

export async function fetchEventDetails(eventId) {
  return apiRequest(`/api/events/${eventId}`, { method: 'GET' });
}

export async function fetchAdminEvents() {
  const data = await apiRequest('/api/events/admin/all', { method: 'GET' });
  return data.events || [];
}

export async function createEvent(payload) {
  return apiRequest('/api/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateEvent(eventId, payload) {
  return apiRequest(`/api/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteEvent(eventId) {
  return apiRequest(`/api/events/${eventId}`, {
    method: 'DELETE',
  });
}

export async function addEventSeats(eventId, payload) {
  return apiRequest(`/api/events/${eventId}/seats`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
