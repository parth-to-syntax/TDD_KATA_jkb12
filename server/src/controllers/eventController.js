import {
  validateAddSeatsInput,
  validateCreateEventInput,
  validateEventSearchQuery,
  validateUpdateEventInput,
} from '../validators/eventValidator.js';

export function createEventController({ eventService }) {
  return {
    async list(_req, res, next) {
      try {
        const events = await eventService.listUpcomingEvents();
        res.status(200).json({ events });
      } catch (error) {
        next(error);
      }
    },

    async listAdmin(_req, res, next) {
      try {
        const events = await eventService.listAllEventsForAdmin();
        res.status(200).json({ events });
      } catch (error) {
        next(error);
      }
    },

    async getById(req, res, next) {
      try {
        const details = await eventService.getEventDetails(req.params.id);
        res.status(200).json(details);
      } catch (error) {
        next(error);
      }
    },

    async search(req, res, next) {
      try {
        const filters = validateEventSearchQuery(req.query);
        const events = await eventService.searchEvents(filters);
        res.status(200).json({ events });
      } catch (error) {
        next(error);
      }
    },

    async create(req, res, next) {
      try {
        const input = validateCreateEventInput(req.body);
        const event = await eventService.createEvent(input);
        res.status(201).json({ message: 'Event created', event });
      } catch (error) {
        next(error);
      }
    },

    async addSeats(req, res, next) {
      try {
        const input = validateAddSeatsInput(req.body);
        const event = await eventService.addSeats(req.params.id, input);
        res.status(200).json({ message: 'Seats added', event });
      } catch (error) {
        next(error);
      }
    },

    async update(req, res, next) {
      try {
        const updates = validateUpdateEventInput(req.body);
        const event = await eventService.updateEvent(req.params.id, updates);
        res.status(200).json({ message: 'Event updated', event });
      } catch (error) {
        next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const event = await eventService.deleteEvent(req.params.id);
        res.status(200).json({ message: 'Event deleted', event });
      } catch (error) {
        next(error);
      }
    },
  };
}
