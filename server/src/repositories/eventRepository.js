import { buildSectionsAndSeats } from '../utils/venueLayouts.js';

const EVENT_COLUMNS = `
  event_id, event_code, name, description, venue, city, category, venue_type,
  event_datetime, end_datetime, image_url, price, total_seats, available_seats,
  status, created_at
`;

export function createEventRepository({ pool }) {
  return {
    async findUpcoming() {
      const result = await pool.query(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE event_datetime >= NOW() AND status = 'ACTIVE'
         ORDER BY event_datetime ASC`
      );
      return result.rows;
    },

    async findAllForAdmin() {
      const result = await pool.query(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         ORDER BY event_datetime DESC`
      );
      return result.rows;
    },

    async searchUpcoming(filters) {
      const conditions = ["event_datetime >= NOW()", "status = 'ACTIVE'"];
      const values = [];

      if (filters.q) {
        values.push(`%${filters.q}%`);
        const idx = values.length;
        conditions.push(
          `(name ILIKE $${idx} OR venue ILIKE $${idx} OR COALESCE(city, '') ILIKE $${idx} OR category ILIKE $${idx})`
        );
      }

      if (filters.venue) {
        values.push(`%${filters.venue}%`);
        const idx = values.length;
        conditions.push(`(venue ILIKE $${idx} OR COALESCE(city, '') ILIKE $${idx})`);
      }

      if (filters.category) {
        values.push(filters.category);
        conditions.push(`LOWER(category) = LOWER($${values.length})`);
      }

      if (filters.startDate) {
        values.push(filters.startDate);
        conditions.push(`event_datetime >= $${values.length}`);
      }

      if (filters.endDate) {
        values.push(filters.endDate);
        conditions.push(`event_datetime <= $${values.length}`);
      }

      if (filters.minPrice !== undefined) {
        values.push(filters.minPrice);
        conditions.push(`price >= $${values.length}`);
      }

      if (filters.maxPrice !== undefined) {
        values.push(filters.maxPrice);
        conditions.push(`price <= $${values.length}`);
      }

      const sql = `
        SELECT ${EVENT_COLUMNS}
        FROM events
        WHERE ${conditions.join(' AND ')}
        ORDER BY event_datetime ASC
      `;

      const result = await pool.query(sql, values);
      return result.rows;
    },

    async findById(eventId) {
      const result = await pool.query(
        `SELECT ${EVENT_COLUMNS} FROM events WHERE event_id = $1 LIMIT 1`,
        [eventId]
      );
      return result.rows[0] || null;
    },

    async findByIdWithSectionsAndSeats(eventId, currentUserId = null) {
      const event = await this.findById(eventId);
      if (!event) return null;

      const sectionsRes = await pool.query(
        `SELECT section_id, event_id, section_code, section_name, section_type, tier,
                display_order, capacity, price, layout_config
         FROM venue_sections
         WHERE event_id = $1
         ORDER BY display_order ASC`,
        [eventId]
      );

      const seatsRes = await pool.query(
        `SELECT
           es.seat_id,
           es.event_id,
           es.section_id,
           es.row_label,
           es.seat_number,
           es.seat_code,
           es.price,
           es.status,
           sh.user_id AS held_by_user_id,
           sh.expires_at AS hold_expires_at,
           CASE
             WHEN es.status IN ('BOOKED', 'UNAVAILABLE') THEN es.status
             WHEN sh.hold_id IS NOT NULL AND sh.expires_at > NOW() THEN
               CASE
                 WHEN $2::bigint IS NOT NULL AND sh.user_id = $2::bigint THEN 'HELD_BY_ME'
                 ELSE 'HELD_BY_OTHER'
               END
             ELSE 'AVAILABLE'
           END AS effective_status
         FROM event_seats es
         LEFT JOIN seat_holds sh
           ON sh.event_seat_id = es.seat_id AND sh.expires_at > NOW()
         WHERE es.event_id = $1
         ORDER BY es.section_id ASC, es.row_label ASC, es.seat_number ASC`,
        [eventId, currentUserId]
      );

      return {
        event,
        sections: sectionsRes.rows,
        seats: seatsRes.rows,
      };
    },

    async findByCode(eventCode) {
      const result = await pool.query(
        `SELECT ${EVENT_COLUMNS} FROM events WHERE LOWER(event_code) = LOWER($1) LIMIT 1`,
        [eventCode]
      );
      return result.rows[0] || null;
    },

    async createEvent(data) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const eventRes = await client.query(
          `INSERT INTO events
            (event_code, name, description, venue, city, category, venue_type,
             event_datetime, end_datetime, image_url, price, total_seats, available_seats, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'ACTIVE')
           RETURNING ${EVENT_COLUMNS}`,
          [
            data.event_code,
            data.name,
            data.description,
            data.venue,
            data.city,
            data.category,
            data.venue_type,
            data.event_datetime,
            data.end_datetime,
            data.image_url,
            data.price,
            data.total_seats,
            data.available_seats,
          ]
        );
        const createdEvent = eventRes.rows[0];

        const sections = buildSectionsAndSeats({
          category: data.category,
          totalSeats: data.total_seats,
          basePrice: data.price,
        });

        for (const sec of sections) {
          const secRes = await client.query(
            `INSERT INTO venue_sections
              (event_id, section_code, section_name, section_type, tier, display_order, capacity, price, layout_config)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             RETURNING section_id`,
            [
              createdEvent.event_id,
              sec.section_code,
              sec.section_name,
              sec.section_type,
              sec.tier || 'MAIN',
              sec.display_order,
              sec.capacity,
              sec.price,
              JSON.stringify(sec.layout_config),
            ]
          );
          const sectionId = secRes.rows[0].section_id;

          if (sec.seats.length > 0) {
            const seatValues = [];
            const placeholders = sec.seats.map((seat, idx) => {
              const base = idx * 7;
              seatValues.push(
                createdEvent.event_id,
                sectionId,
                seat.row_label,
                seat.seat_number,
                seat.seat_code,
                seat.price,
                seat.status
              );
              return `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7})`;
            });

            await client.query(
              `INSERT INTO event_seats
                (event_id, section_id, row_label, seat_number, seat_code, price, status)
               VALUES ${placeholders.join(',')}`,
              seatValues
            );
          }
        }

        await client.query('COMMIT');
        return createdEvent;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async addSeatsToEvent(eventId, { additionalSeats, sectionCode }) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const secRes = sectionCode
          ? await client.query(
              `SELECT * FROM venue_sections WHERE event_id = $1 AND section_code = $2 LIMIT 1`,
              [eventId, sectionCode]
            )
          : await client.query(
              `SELECT * FROM venue_sections WHERE event_id = $1 ORDER BY display_order DESC LIMIT 1`,
              [eventId]
            );

        const section = secRes.rows[0];
        if (!section) {
          return null;
        }

        const existingCountRes = await client.query(
          `SELECT COUNT(*)::int AS cnt FROM event_seats WHERE section_id = $1`,
          [section.section_id]
        );
        const startIndex = existingCountRes.rows[0].cnt;
        const prefix = section.layout_config?.prefix || section.section_code.slice(0, 3);
        const seatsPerRow = section.layout_config?.seatsPerRow || 10;

        const seatValues = [];
        const placeholders = [];

        for (let i = 0; i < additionalSeats; i++) {
          const absIdx = startIndex + i;
          const rowIndex = Math.floor(absIdx / seatsPerRow);
          const rowLabel = String.fromCharCode(65 + (rowIndex % 26));
          const seatNumber = (absIdx % seatsPerRow) + 1;
          const paddedNum = String(seatNumber).padStart(2, '0');
          const suffix = rowIndex >= 26 ? `${Math.floor(rowIndex / 26)}` : '';
          const seatCode = `${prefix}-${rowLabel}${suffix}${paddedNum}`;

          const base = i * 7;
          seatValues.push(
            eventId,
            section.section_id,
            `${rowLabel}${suffix}`,
            seatNumber,
            seatCode,
            section.price,
            'AVAILABLE'
          );
          placeholders.push(
            `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7})`
          );
        }

        await client.query(
          `INSERT INTO event_seats
            (event_id, section_id, row_label, seat_number, seat_code, price, status)
           VALUES ${placeholders.join(',')}
           ON CONFLICT (event_id, seat_code) DO NOTHING`,
          seatValues
        );

        await client.query(
          `UPDATE venue_sections SET capacity = capacity + $1 WHERE section_id = $2`,
          [additionalSeats, section.section_id]
        );

        const updatedEventRes = await client.query(
          `UPDATE events
           SET total_seats = total_seats + $1,
               available_seats = available_seats + $1
           WHERE event_id = $2
           RETURNING ${EVENT_COLUMNS}`,
          [additionalSeats, eventId]
        );

        await client.query('COMMIT');
        return updatedEventRes.rows[0];
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async updateEvent(eventId, updates) {
      const keys = Object.keys(updates);
      if (keys.length === 0) return this.findById(eventId);

      const setClauses = keys.map((key, idx) => `${key} = $${idx + 1}`);
      const values = [...Object.values(updates), eventId];

      const result = await pool.query(
        `UPDATE events
         SET ${setClauses.join(', ')}
         WHERE event_id = $${values.length}
         RETURNING ${EVENT_COLUMNS}`,
        values
      );
      return result.rows[0] || null;
    },

    async deleteEvent(eventId) {
      const bookingsCheck = await pool.query(
        `SELECT COUNT(*)::int AS cnt FROM bookings WHERE event_id = $1`,
        [eventId]
      );
      if (bookingsCheck.rows[0].cnt > 0) {
        const archived = await pool.query(
          `UPDATE events SET status = 'ARCHIVED' WHERE event_id = $1 RETURNING ${EVENT_COLUMNS}`,
          [eventId]
        );
        return archived.rows[0] || null;
      }

      const result = await pool.query(
        `DELETE FROM events WHERE event_id = $1 RETURNING ${EVENT_COLUMNS}`,
        [eventId]
      );
      return result.rows[0] || null;
    },
  };
}
