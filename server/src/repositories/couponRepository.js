export function createCouponRepository({ pool }) {
  return {
    async findByCode(code) {
      const res = await pool.query(
        `SELECT * FROM coupons WHERE UPPER(code) = UPPER($1) LIMIT 1`,
        [code]
      );
      return res.rows[0] || null;
    },

    async findAll() {
      const res = await pool.query(
        `SELECT * FROM coupons ORDER BY created_at DESC`
      );
      return res.rows;
    },

    async countRedemptions(couponId) {
      const res = await pool.query(
        `SELECT COUNT(*)::int AS cnt FROM coupon_redemptions WHERE coupon_id = $1`,
        [couponId]
      );
      return res.rows[0].cnt;
    },

    async countUserRedemptions(couponId, userId) {
      const res = await pool.query(
        `SELECT COUNT(*)::int AS cnt
         FROM coupon_redemptions
         WHERE coupon_id = $1 AND user_id = $2`,
        [couponId, userId]
      );
      return res.rows[0].cnt;
    },

    async createCoupon(data) {
      const res = await pool.query(
        `INSERT INTO coupons
          (code, description, discount_type, discount_value, max_discount_paise,
           minimum_order_paise, usage_limit, per_user_limit, starts_at, expires_at, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         RETURNING *`,
        [
          data.code.trim().toUpperCase(),
          data.description || null,
          data.discount_type,
          data.discount_value,
          data.max_discount_paise ?? null,
          data.minimum_order_paise ?? 0,
          data.usage_limit ?? null,
          data.per_user_limit ?? 1,
          data.starts_at ?? null,
          data.expires_at ?? null,
          data.active ?? true,
        ]
      );
      return res.rows[0];
    },

    async updateCoupon(couponId, updates) {
      const allowed = [
        'description',
        'discount_type',
        'discount_value',
        'max_discount_paise',
        'minimum_order_paise',
        'usage_limit',
        'per_user_limit',
        'starts_at',
        'expires_at',
        'active',
      ];
      const keys = Object.keys(updates).filter((k) => allowed.includes(k));
      if (keys.length === 0) return null;

      const setClauses = keys.map((k, i) => `${k} = $${i + 1}`);
      const values = [...keys.map((k) => updates[k]), couponId];

      const res = await pool.query(
        `UPDATE coupons SET ${setClauses.join(', ')} WHERE coupon_id = $${values.length} RETURNING *`,
        values
      );
      return res.rows[0] || null;
    },
  };
}
