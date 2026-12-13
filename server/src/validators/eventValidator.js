import { AppError } from '../utils/AppError.js';
import { resolveVenueType } from '../utils/venueLayouts.js';

function parsePositiveNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new AppError(`${fieldName} must be a valid non-negative number`, 400);
  }
  return num;
}

function parsePositiveInt(value, fieldName, { allowZero = false } = {}) {
  const num = Number(value);
  const min = allowZero ? 0 : 1;
  if (!Number.isInteger(num) || num < min) {
    throw new AppError(
      `${fieldName} must be an integer ${allowZero ? '>= 0' : '>= 1'}`,
      400
    );
  }
  return num;
}

function parseFutureDate(value, fieldName) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} must be a valid ISO date`, 400);
  }
  if (date.getTime() <= Date.now()) {
    throw new AppError(`${fieldName} must be in the future`, 400);
  }
  return date.toISOString();
}

export function validateCreateEventInput(body) {
  const {
    event_code,
    name,
    description,
    venue,
    city,
    category,
    event_datetime,
    end_datetime,
    image_url,
    price,
    total_seats,
    available_seats,
  } = body ?? {};

  if (
    typeof event_code !== 'string' ||
    typeof name !== 'string' ||
    typeof venue !== 'string' ||
    typeof category !== 'string'
  ) {
    throw new AppError(
      'event_code, name, venue, category, event_datetime, price, and total_seats are required',
      400
    );
  }

  const trimmedCode = event_code.trim().toUpperCase();
  const trimmedName = name.trim();
  const trimmedVenue = venue.trim();
  const trimmedCategory = category.trim();

  if (!trimmedCode || !trimmedName || !trimmedVenue || !trimmedCategory) {
    throw new AppError('Event fields cannot be empty', 400);
  }

  const parsedDate = parseFutureDate(event_datetime, 'event_datetime');
  const parsedPrice = parsePositiveNumber(price, 'price');
  const parsedTotalSeats = parsePositiveInt(total_seats, 'total_seats');
  const parsedAvailableSeats =
    available_seats !== undefined
      ? parsePositiveInt(available_seats, 'available_seats', { allowZero: true })
      : parsedTotalSeats;

  if (parsedAvailableSeats > parsedTotalSeats) {
    throw new AppError('available_seats cannot exceed total_seats', 400);
  }

  return {
    event_code: trimmedCode,
    name: trimmedName,
    description: typeof description === 'string' ? description.trim() : null,
    venue: trimmedVenue,
    city: typeof city === 'string' && city.trim() ? city.trim() : null,
    category: trimmedCategory,
    venue_type: resolveVenueType(trimmedCategory),
    event_datetime: parsedDate,
    end_datetime: end_datetime ? new Date(end_datetime).toISOString() : null,
    image_url: typeof image_url === 'string' && image_url.trim() ? image_url.trim() : null,
    price: parsedPrice,
    total_seats: parsedTotalSeats,
    available_seats: parsedAvailableSeats,
  };
}

export function validateUpdateEventInput(body) {
  if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
    throw new AppError('At least one field must be provided for update', 400);
  }

  const updates = {};

  if (body.event_code !== undefined) {
    if (typeof body.event_code !== 'string' || !body.event_code.trim()) {
      throw new AppError('event_code must be a non-empty string', 400);
    }
    updates.event_code = body.event_code.trim().toUpperCase();
  }
  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) {
      throw new AppError('name must be a non-empty string', 400);
    }
    updates.name = body.name.trim();
  }
  if (body.venue !== undefined) {
    if (typeof body.venue !== 'string' || !body.venue.trim()) {
      throw new AppError('venue must be a non-empty string', 400);
    }
    updates.venue = body.venue.trim();
  }
  if (body.category !== undefined) {
    if (typeof body.category !== 'string' || !body.category.trim()) {
      throw new AppError('category must be a non-empty string', 400);
    }
    updates.category = body.category.trim();
    updates.venue_type = resolveVenueType(updates.category);
  }
  if (body.description !== undefined) {
    updates.description = typeof body.description === 'string' ? body.description.trim() : null;
  }
  if (body.city !== undefined) {
    updates.city = typeof body.city === 'string' ? body.city.trim() : null;
  }
  if (body.image_url !== undefined) {
    updates.image_url = typeof body.image_url === 'string' ? body.image_url.trim() : null;
  }
  if (body.event_datetime !== undefined) {
    updates.event_datetime = parseFutureDate(body.event_datetime, 'event_datetime');
  }
  if (body.price !== undefined) {
    updates.price = parsePositiveNumber(body.price, 'price');
  }
  if (body.total_seats !== undefined) {
    updates.total_seats = parsePositiveInt(body.total_seats, 'total_seats');
  }
  if (body.available_seats !== undefined) {
    updates.available_seats = parsePositiveInt(
      body.available_seats,
      'available_seats',
      { allowZero: true }
    );
  }

  return updates;
}

export function validateEventSearchQuery(query) {
  const filters = {};

  if (typeof query.q === 'string' && query.q.trim()) {
    filters.q = query.q.trim();
  }
  if (typeof query.venue === 'string' && query.venue.trim()) {
    filters.venue = query.venue.trim();
  }
  if (
    typeof query.category === 'string' &&
    query.category.trim() &&
    query.category.trim().toLowerCase() !== 'all'
  ) {
    filters.category = query.category.trim();
  }
  if (query.startDate) {
    const start = new Date(query.startDate);
    if (Number.isNaN(start.getTime())) {
      throw new AppError('startDate must be a valid date', 400);
    }
    filters.startDate = start.toISOString();
  }
  if (query.endDate) {
    const end = new Date(query.endDate);
    if (Number.isNaN(end.getTime())) {
      throw new AppError('endDate must be a valid date', 400);
    }
    filters.endDate = end.toISOString();
  }
  if (query.minPrice !== undefined && query.minPrice !== '') {
    filters.minPrice = parsePositiveNumber(query.minPrice, 'minPrice');
  }
  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    filters.maxPrice = parsePositiveNumber(query.maxPrice, 'maxPrice');
  }

  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    throw new AppError('minPrice cannot be greater than maxPrice', 400);
  }

  return filters;
}

export function validateAddSeatsInput(body) {
  const { additionalSeats, sectionCode } = body ?? {};
  const count = parsePositiveInt(additionalSeats, 'additionalSeats');
  return {
    additionalSeats: count,
    sectionCode:
      typeof sectionCode === 'string' && sectionCode.trim()
        ? sectionCode.trim().toUpperCase()
        : null,
  };
}
