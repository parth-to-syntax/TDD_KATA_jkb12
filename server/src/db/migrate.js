import pool from '../config/db.js';

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Safely extend events table for Admin Dashboard & Venue Maps
    await client.query(`
      ALTER TABLE events
        ADD COLUMN IF NOT EXISTS description TEXT,
        ADD COLUMN IF NOT EXISTS city VARCHAR(120),
        ADD COLUMN IF NOT EXISTS end_datetime TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS image_url TEXT,
        ADD COLUMN IF NOT EXISTS venue_type VARCHAR(40),
        ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE';
    `);

    // Normalized venue_sections table
    await client.query(`
      CREATE TABLE IF NOT EXISTS venue_sections (
        section_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
        section_code VARCHAR(40) NOT NULL,
        section_name VARCHAR(100) NOT NULL,
        section_type VARCHAR(40) NOT NULL,
        display_order INT NOT NULL DEFAULT 0,
        capacity INT NOT NULL CHECK (capacity >= 0),
        price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
        layout_config JSONB NOT NULL DEFAULT '{}'::jsonb,
        CONSTRAINT uq_venue_sections_event_code UNIQUE (event_id, section_code)
      );
    `);

    // Normalized event_seats table
    await client.query(`
      CREATE TABLE IF NOT EXISTS event_seats (
        seat_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
        section_id BIGINT NOT NULL REFERENCES venue_sections(section_id) ON DELETE CASCADE,
        row_label VARCHAR(10) NOT NULL,
        seat_number INT NOT NULL,
        seat_code VARCHAR(40) NOT NULL,
        price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
        status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
        CONSTRAINT uq_event_seats_event_code UNIQUE (event_id, seat_code)
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_event_seats_event_section
      ON event_seats (event_id, section_id);
    `);

    // Normalized booking_seats join table
    await client.query(`
      CREATE TABLE IF NOT EXISTS booking_seats (
        booking_seat_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        booking_id BIGINT NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
        event_seat_id BIGINT NOT NULL REFERENCES event_seats(seat_id) ON DELETE RESTRICT,
        price_at_booking NUMERIC(10,2) NOT NULL,
        CONSTRAINT uq_booking_seats_pair UNIQUE (booking_id, event_seat_id)
      );
    `);

    await client.query('COMMIT');
    console.log('Database migrations completed successfully.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

if (process.argv[1]?.endsWith('migrate.js')) {
  runMigrations()
    .then(() => pool.end())
    .catch(() => process.exit(1));
}
