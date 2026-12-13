import { AppError } from '../utils/AppError.js';

const HOLD_MINUTES = 10;

export function createSeatHoldRepository({ pool }) {
  return {
    async holdSeatsTransactional({ userId, eventId, seatIds }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const eventRes = await client.query(
          `SELECT event_id, event_datetime, status
           FROM events
           WHERE event_id = $1`,
          [eventId]
        );
        const event = eventRes.rows[0];
        if (!event || event.status !== 'ACTIVE') {
          throw new AppError('Event not found', 404);
        }
        if (new Date(event.event_datetime).getTime() <= Date.now()) {
          throw new AppError('Cannot hold seats for past events', 400);
        }

        // Remove expired holds for these seats so they are reclaimable
        await client.query(
          `DELETE FROM seat_holds
           WHERE event_seat_id = ANY($1::bigint[]) AND expires_at <= NOW()`,
          [seatIds]
        );

        // Lock requested seats
        const seatRes = await client.query(
          `SELECT seat_id, status
           FROM event_seats
           WHERE event_id = $1 AND seat_id = ANY($2::bigint[])
           FOR UPDATE`,
          [eventId, seatIds]
        );

        if (seatRes.rows.length !== seatIds.length) {
          throw new AppError('One or more selected seats do not exist for this event', 400);
        }

        const bookedOrUnavailable = seatRes.rows.filter(
          (s) => s.status === 'BOOKED' || s.status === 'UNAVAILABLE'
        );
        if (bookedOrUnavailable.length > 0) {
          throw new AppError('One or more selected seats are already booked', 409);
        }

        // Check active holds by other users
        const activeOtherRes = await client.query(
          `SELECT hold_id, event_seat_id, user_id
           FROM seat_holds
           WHERE event_seat_id = ANY($1::bigint[])
             AND expires_at > NOW()
             AND user_id <> $2`,
          [seatIds, userId]
        );

        if (activeOtherRes.rows.length > 0) {
          throw new AppError('One or more selected seats are currently held by another user', 409);
        }

        const expiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000).toISOString();
        const holds = [];

        for (const seatId of seatIds) {
          const upsertRes = await client.query(
            `INSERT INTO seat_holds (user_id, event_id, event_seat_id, expires_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (event_seat_id)
             DO UPDATE SET user_id = EXCLUDED.user_id,
                           expires_at = EXCLUDED.expires_at
             RETURNING hold_id, user_id, event_id, event_seat_id, expires_at, created_at`,
            [userId, eventId, seatId, expiresAt]
          );
          holds.push(upsertRes.rows[0]);
        }

        await client.query('COMMIT');
        return { holds, expiresAt };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async findActiveByUser(userId) {
      // Clean up expired holds for this user
      await pool.query(
        `DELETE FROM seat_holds WHERE user_id = $1 AND expires_at <= NOW()`,
        [userId]
      );

      const res = await pool.query(
        `SELECT
           sh.hold_id,
           sh.user_id,
           sh.event_id,
           sh.event_seat_id,
           sh.expires_at,
           sh.created_at,
           e.name AS event_name,
           e.venue AS event_venue,
           e.city AS event_city,
           e.category AS event_category,
           e.event_datetime,
           es.seat_code,
           es.row_label,
           es.seat_number,
           es.price AS seat_price,
           vs.section_name,
           vs.section_code,
           vs.tier
         FROM seat_holds sh
         JOIN events e ON e.event_id = sh.event_id
         JOIN event_seats es ON es.seat_id = sh.event_seat_id
         JOIN venue_sections vs ON vs.section_id = es.section_id
         WHERE sh.user_id = $1 AND sh.expires_at > NOW()
         ORDER BY sh.expires_at ASC, es.seat_code ASC`,
        [userId]
      );
      return res.rows;
    },

    async releaseHold({ holdId, userId }) {
      const existing = await pool.query(
        `SELECT hold_id, user_id FROM seat_holds WHERE hold_id = $1 LIMIT 1`,
        [holdId]
      );
      const hold = existing.rows[0];
      if (!hold) {
        throw new AppError('Seat hold not found', 404);
      }
      if (String(hold.user_id) !== String(userId)) {
        throw new AppError('You can only release your own seat holds', 403);
      }
      await pool.query(`DELETE FROM seat_holds WHERE hold_id = $1`, [holdId]);
      return { released: true, hold_id: holdId };
    },
  };
}
