import { AppError } from '../utils/AppError.js';

export function createBookingRepository({ pool }) {
  return {
    async createBookingTransactional({ userId, eventId, seatIds }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const eventRes = await client.query(
          `SELECT event_id, event_datetime, available_seats, status
           FROM events
           WHERE event_id = $1
           FOR UPDATE`,
          [eventId]
        );
        const event = eventRes.rows[0];
        if (!event || event.status !== 'ACTIVE') {
          throw new AppError('Event not found', 404);
        }
        if (new Date(event.event_datetime).getTime() <= Date.now()) {
          throw new AppError('Cannot book seats for past events', 400);
        }

        // Lock requested seats and verify they belong to this event and are AVAILABLE
        const seatRes = await client.query(
          `SELECT seat_id, seat_code, price, status
           FROM event_seats
           WHERE event_id = $1 AND seat_id = ANY($2::bigint[])
           FOR UPDATE`,
          [eventId, seatIds]
        );

        if (seatRes.rows.length !== seatIds.length) {
          throw new AppError(
            'One or more selected seats do not exist for this event',
            400
          );
        }

        const unavailable = seatRes.rows.filter((s) => s.status !== 'AVAILABLE');
        if (unavailable.length > 0) {
          throw new AppError(
            'One or more selected seats are no longer available',
            409
          );
        }

        // Mark seats as BOOKED
        await client.query(
          `UPDATE event_seats
           SET status = 'BOOKED'
           WHERE event_id = $1 AND seat_id = ANY($2::bigint[])`,
          [eventId, seatIds]
        );

        // Decrement event available_seats
        await client.query(
          `UPDATE events
           SET available_seats = available_seats - $1
           WHERE event_id = $2`,
          [seatIds.length, eventId]
        );

        const totalPrice = seatRes.rows.reduce(
          (sum, s) => sum + Number(s.price),
          0
        );
        const avgPrice = totalPrice / seatRes.rows.length;

        const bookingRes = await client.query(
          `INSERT INTO bookings
            (user_id, event_id, ticket_count, price_per_ticket, total_price, status)
           VALUES ($1, $2, $3, $4, $5, 'CONFIRMED')
           RETURNING booking_id, user_id, event_id, ticket_count, price_per_ticket, total_price, status, booked_at`,
          [userId, eventId, seatIds.length, avgPrice.toFixed(2), totalPrice.toFixed(2)]
        );
        const booking = bookingRes.rows[0];

        for (const seat of seatRes.rows) {
          await client.query(
            `INSERT INTO booking_seats (booking_id, event_seat_id, price_at_booking)
             VALUES ($1, $2, $3)`,
            [booking.booking_id, seat.seat_id, seat.price]
          );
        }

        await client.query('COMMIT');
        return {
          ...booking,
          seats: seatRes.rows.map((s) => ({
            seat_id: s.seat_id,
            seat_code: s.seat_code,
            price: s.price,
          })),
        };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async findByUserId(userId) {
      const result = await pool.query(
        `SELECT
           b.booking_id,
           b.user_id,
           b.event_id,
           b.ticket_count,
           b.price_per_ticket,
           b.total_price,
           b.status,
           b.booked_at,
           e.name AS event_name,
           e.venue AS event_venue,
           e.city AS event_city,
           e.category AS event_category,
           e.event_datetime,
           COALESCE(
             json_agg(
               json_build_object(
                 'seat_id', es.seat_id,
                 'seat_code', es.seat_code,
                 'price', bs.price_at_booking
               )
             ) FILTER (WHERE es.seat_id IS NOT NULL),
             '[]'::json
           ) AS seats
         FROM bookings b
         JOIN events e ON e.event_id = b.event_id
         LEFT JOIN booking_seats bs ON bs.booking_id = b.booking_id
         LEFT JOIN event_seats es ON es.seat_id = bs.event_seat_id
         WHERE b.user_id = $1
         GROUP BY b.booking_id, e.event_id
         ORDER BY b.booked_at DESC`,
        [userId]
      );
      return result.rows;
    },

    async cancelBookingTransactional({ bookingId, userId }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const bookingRes = await client.query(
          `SELECT b.booking_id, b.user_id, b.event_id, b.status, e.event_datetime
           FROM bookings b
           JOIN events e ON e.event_id = b.event_id
           WHERE b.booking_id = $1
           FOR UPDATE OF b`,
          [bookingId]
        );
        const booking = bookingRes.rows[0];
        if (!booking) {
          throw new AppError('Booking not found', 404);
        }
        if (String(booking.user_id) !== String(userId)) {
          throw new AppError('You can only cancel your own bookings', 403);
        }
        if (booking.status === 'CANCELLED') {
          throw new AppError('Booking is already cancelled', 400);
        }
        if (new Date(booking.event_datetime).getTime() <= Date.now()) {
          throw new AppError(
            'Cannot cancel booking after the event has started',
            400
          );
        }

        const seatsRes = await client.query(
          `SELECT event_seat_id FROM booking_seats WHERE booking_id = $1`,
          [bookingId]
        );
        const seatIds = seatsRes.rows.map((r) => r.event_seat_id);

        if (seatIds.length > 0) {
          await client.query(
            `UPDATE event_seats
             SET status = 'AVAILABLE'
             WHERE seat_id = ANY($1::bigint[])`,
            [seatIds]
          );
          await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1
             WHERE event_id = $2`,
            [seatIds.length, booking.event_id]
          );
        }

        const updatedRes = await client.query(
          `UPDATE bookings
           SET status = 'CANCELLED'
           WHERE booking_id = $1
           RETURNING booking_id, user_id, event_id, ticket_count, price_per_ticket, total_price, status, booked_at`,
          [bookingId]
        );

        await client.query('COMMIT');
        return updatedRes.rows[0];
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
