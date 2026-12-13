import { deleteCachedKey, getCachedJson, setCachedJson } from '../config/redis.js';
import { AppError } from '../utils/AppError.js';

const UPCOMING_EVENTS_CACHE_KEY = 'kata:events:upcoming';

export function createEventService({ eventRepository }) {
  return {
    async listUpcomingEvents() {
      const cached = await getCachedJson(UPCOMING_EVENTS_CACHE_KEY);
      if (cached) return cached;

      const events = await eventRepository.findUpcoming();
      await setCachedJson(UPCOMING_EVENTS_CACHE_KEY, events, 60);
      return events;
    },

    async listAllEventsForAdmin() {
      if (eventRepository.findAllForAdmin) {
        return eventRepository.findAllForAdmin();
      }
      return eventRepository.findUpcoming();
    },

    async getEventDetails(eventId) {
      if (eventRepository.findByIdWithSectionsAndSeats) {
        const details = await eventRepository.findByIdWithSectionsAndSeats(eventId);
        if (!details) throw new AppError('Event not found', 404);
        return details;
      }
      const event = await eventRepository.findById(eventId);
      if (!event) throw new AppError('Event not found', 404);
      return { event, sections: [], seats: [] };
    },

    async searchEvents(filters) {
      return eventRepository.searchUpcoming(filters);
    },

    async createEvent(data) {
      const existing = await eventRepository.findByCode(data.event_code);
      if (existing) {
        throw new AppError('An event with this event_code already exists', 409);
      }
      const created = await eventRepository.createEvent(data);
      await deleteCachedKey(UPCOMING_EVENTS_CACHE_KEY);
      return created;
    },

    async addSeats(eventId, { additionalSeats, sectionCode }) {
      const existing = await eventRepository.findById(eventId);
      if (!existing) {
        throw new AppError('Event not found', 404);
      }
      const updated = await eventRepository.addSeatsToEvent(eventId, {
        additionalSeats,
        sectionCode,
      });
      if (!updated) {
        throw new AppError('Target venue section not found for this event', 404);
      }
      await deleteCachedKey(UPCOMING_EVENTS_CACHE_KEY);
      return updated;
    },

    async updateEvent(eventId, updates) {
      const existing = await eventRepository.findById(eventId);
      if (!existing) {
        throw new AppError('Event not found', 404);
      }

      if (updates.event_code && updates.event_code !== existing.event_code) {
        const duplicate = await eventRepository.findByCode(updates.event_code);
        if (duplicate) {
          throw new AppError('An event with this event_code already exists', 409);
        }
      }

      const nextTotal = updates.total_seats ?? existing.total_seats;
      const nextAvailable = updates.available_seats ?? existing.available_seats;
      if (nextAvailable > nextTotal) {
        throw new AppError('available_seats cannot exceed total_seats', 400);
      }

      return eventRepository.updateEvent(eventId, updates);
    },

    async deleteEvent(eventId) {
      const deleted = await eventRepository.deleteEvent(eventId);
      if (!deleted) {
        throw new AppError('Event not found', 404);
      }
      return deleted;
    },
  };
}
