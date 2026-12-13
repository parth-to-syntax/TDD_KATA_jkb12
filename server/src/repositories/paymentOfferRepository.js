export function createPaymentOfferRepository({ pool }) {
  return {
    async findActiveEligible(subtotalPaise) {
      const res = await pool.query(
        `SELECT * FROM payment_offers
         WHERE active = TRUE
           AND (starts_at IS NULL OR starts_at <= NOW())
           AND (expires_at IS NULL OR expires_at >= NOW())
           AND minimum_order_paise <= $1
         ORDER BY created_at ASC`,
        [subtotalPaise]
      );
      return res.rows;
    },

    async findByCode(offerCode) {
      const res = await pool.query(
        `SELECT * FROM payment_offers WHERE UPPER(offer_code) = UPPER($1) LIMIT 1`,
        [offerCode]
      );
      return res.rows[0] || null;
    },

    async findAll() {
      const res = await pool.query(
        `SELECT * FROM payment_offers ORDER BY created_at DESC`
      );
      return res.rows;
    },

    async createOffer(data) {
      const res = await pool.query(
        `INSERT INTO payment_offers
          (offer_code, bank_name, payment_method, description, discount_type,
           discount_value, max_discount_paise, minimum_order_paise, starts_at, expires_at, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         RETURNING *`,
        [
          data.offer_code.trim().toUpperCase(),
          data.bank_name.trim(),
          data.payment_method || 'CARD',
          data.description || null,
          data.discount_type,
          data.discount_value,
          data.max_discount_paise ?? null,
          data.minimum_order_paise ?? 0,
          data.starts_at ?? null,
          data.expires_at ?? null,
          data.active ?? true,
        ]
      );
      return res.rows[0];
    },

    async updateOffer(offerId, updates) {
      const allowed = [
        'bank_name',
        'payment_method',
        'description',
        'discount_type',
        'discount_value',
        'max_discount_paise',
        'minimum_order_paise',
        'starts_at',
        'expires_at',
        'active',
      ];
      const keys = Object.keys(updates).filter((k) => allowed.includes(k));
      if (keys.length === 0) return null;

      const setClauses = keys.map((k, i) => `${k} = $${i + 1}`);
      const values = [...keys.map((k) => updates[k]), offerId];

      const res = await pool.query(
        `UPDATE payment_offers SET ${setClauses.join(', ')} WHERE offer_id = $${values.length} RETURNING *`,
        values
      );
      return res.rows[0] || null;
    },
  };
}
