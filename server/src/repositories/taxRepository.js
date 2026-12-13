export function createTaxRepository({ pool }) {
  return {
    async getDefaultSettings() {
      const res = await pool.query(
        `SELECT tax_rate_bps, convenience_fee_paise, tax_basis
         FROM tax_settings
         WHERE setting_key = 'DEFAULT'
         LIMIT 1`
      );
      return (
        res.rows[0] || {
          tax_rate_bps: 1800,
          convenience_fee_paise: 5000,
          tax_basis: 'SUBTOTAL_PLUS_FEE',
        }
      );
    },

    async updateDefaultSettings({ tax_rate_bps, convenience_fee_paise, tax_basis }) {
      const res = await pool.query(
        `UPDATE tax_settings
         SET tax_rate_bps = COALESCE($1, tax_rate_bps),
             convenience_fee_paise = COALESCE($2, convenience_fee_paise),
             tax_basis = COALESCE($3, tax_basis),
             updated_at = NOW()
         WHERE setting_key = 'DEFAULT'
         RETURNING tax_rate_bps, convenience_fee_paise, tax_basis`,
        [tax_rate_bps, convenience_fee_paise, tax_basis]
      );
      return res.rows[0];
    },
  };
}
