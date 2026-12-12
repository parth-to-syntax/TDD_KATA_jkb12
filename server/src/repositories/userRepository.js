export function createUserRepository({ pool }) {
  return {
    async findByEmail(email) {
      const result = await pool.query(
        `SELECT user_id, name, email, password_hash, role, created_at
         FROM users
         WHERE LOWER(email) = LOWER($1)
         LIMIT 1`,
        [email]
      );
      return result.rows[0] || null;
    },

    async findById(userId) {
      const result = await pool.query(
        `SELECT user_id, name, email, password_hash, role, created_at
         FROM users
         WHERE user_id = $1
         LIMIT 1`,
        [userId]
      );
      return result.rows[0] || null;
    },

    async createUser({ name, email, passwordHash, role = 'USER' }) {
      const result = await pool.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         RETURNING user_id, name, email, password_hash, role, created_at`,
        [name, email, passwordHash, role]
      );
      return result.rows[0];
    },
  };
}
