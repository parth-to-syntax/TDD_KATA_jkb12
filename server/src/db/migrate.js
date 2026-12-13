import pool from '../config/db.js';

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Safely extend events table
    await client.query(`
      ALTER TABLE events
        ADD COLUMN IF NOT EXISTS description TEXT,
        ADD COLUMN IF NOT EXISTS city VARCHAR(120),
        ADD COLUMN IF NOT EXISTS end_datetime TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS image_url TEXT,
        ADD COLUMN IF NOT EXISTS venue_type VARCHAR(40),
        ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    `);

    // Normalized venue_sections table
    await client.query(`
      CREATE TABLE IF NOT EXISTS venue_sections (
        section_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
        section_code VARCHAR(40) NOT NULL,
        section_name VARCHAR(100) NOT NULL,
        section_type VARCHAR(40) NOT NULL,
        tier VARCHAR(30) NOT NULL DEFAULT 'MAIN',
        display_order INT NOT NULL DEFAULT 0,
        capacity INT NOT NULL CHECK (capacity >= 0),
        price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
        layout_config JSONB NOT NULL DEFAULT '{}'::jsonb,
        CONSTRAINT uq_venue_sections_event_code UNIQUE (event_id, section_code)
      );
    `);

    await client.query(`
      ALTER TABLE venue_sections
        ADD COLUMN IF NOT EXISTS tier VARCHAR(30) NOT NULL DEFAULT 'MAIN';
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
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT uq_event_seats_event_code UNIQUE (event_id, seat_code)
      );
    `);

    await client.query(`
      ALTER TABLE event_seats
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_event_seats_event_section
      ON event_seats (event_id, section_id);
    `);

    // Extend bookings with integer-paise price snapshot & payment/reference fields
    await client.query(`
      ALTER TABLE bookings
        ADD COLUMN IF NOT EXISTS booking_reference VARCHAR(40),
        ADD COLUMN IF NOT EXISTS subtotal_paise INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS convenience_fee_paise INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS tax_rate_bps INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS tax_amount_paise INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS coupon_discount_paise INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS payment_discount_paise INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS final_amount_paise INT NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        ADD COLUMN IF NOT EXISTS payment_status VARCHAR(30) NOT NULL DEFAULT 'SIMULATED_PENDING',
        ADD COLUMN IF NOT EXISTS applied_coupon_code VARCHAR(40),
        ADD COLUMN IF NOT EXISTS applied_offer_code VARCHAR(40);
    `);

    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uq_bookings_reference
      ON bookings (booking_reference)
      WHERE booking_reference IS NOT NULL;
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

    // Temporary seat holds (10-minute default expiry)
    await client.query(`
      CREATE TABLE IF NOT EXISTS seat_holds (
        hold_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        event_id BIGINT NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
        event_seat_id BIGINT NOT NULL REFERENCES event_seats(seat_id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT uq_seat_holds_seat UNIQUE (event_seat_id)
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_seat_holds_user_expires
      ON seat_holds (user_id, expires_at);
    `);

    // Coupons
    await client.query(`
      CREATE TABLE IF NOT EXISTS coupons (
        coupon_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        code VARCHAR(40) NOT NULL UNIQUE,
        description TEXT,
        discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('FIXED', 'PERCENTAGE')),
        discount_value INT NOT NULL CHECK (discount_value >= 0),
        max_discount_paise INT CHECK (max_discount_paise IS NULL OR max_discount_paise >= 0),
        minimum_order_paise INT NOT NULL DEFAULT 0 CHECK (minimum_order_paise >= 0),
        usage_limit INT CHECK (usage_limit IS NULL OR usage_limit >= 1),
        per_user_limit INT NOT NULL DEFAULT 1 CHECK (per_user_limit >= 1),
        starts_at TIMESTAMPTZ,
        expires_at TIMESTAMPTZ,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS coupon_redemptions (
        redemption_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        coupon_id BIGINT NOT NULL REFERENCES coupons(coupon_id) ON DELETE RESTRICT,
        user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
        booking_id BIGINT NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
        discount_amount_paise INT NOT NULL CHECK (discount_amount_paise >= 0),
        redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT uq_coupon_redemptions_booking UNIQUE (booking_id)
      );
    `);

    // Bank card payment offers (configurable DB records)
    await client.query(`
      CREATE TABLE IF NOT EXISTS payment_offers (
        offer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        offer_code VARCHAR(40) NOT NULL UNIQUE,
        bank_name VARCHAR(80) NOT NULL,
        payment_method VARCHAR(40) NOT NULL DEFAULT 'CARD',
        description TEXT,
        discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('FIXED', 'PERCENTAGE')),
        discount_value INT NOT NULL CHECK (discount_value >= 0),
        max_discount_paise INT CHECK (max_discount_paise IS NULL OR max_discount_paise >= 0),
        minimum_order_paise INT NOT NULL DEFAULT 0 CHECK (minimum_order_paise >= 0),
        starts_at TIMESTAMPTZ,
        expires_at TIMESTAMPTZ,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Configurable tax & convenience fee settings
    await client.query(`
      CREATE TABLE IF NOT EXISTS tax_settings (
        setting_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        setting_key VARCHAR(60) NOT NULL UNIQUE,
        tax_rate_bps INT NOT NULL DEFAULT 1800 CHECK (tax_rate_bps >= 0),
        convenience_fee_paise INT NOT NULL DEFAULT 5000 CHECK (convenience_fee_paise >= 0),
        tax_basis VARCHAR(40) NOT NULL DEFAULT 'SUBTOTAL_PLUS_FEE',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      INSERT INTO tax_settings (setting_key, tax_rate_bps, convenience_fee_paise, tax_basis)
      VALUES ('DEFAULT', 1800, 5000, 'SUBTOTAL_PLUS_FEE')
      ON CONFLICT (setting_key) DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('Phase 2 database migrations completed successfully.');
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
