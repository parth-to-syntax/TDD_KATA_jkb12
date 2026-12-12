import {
  validateLoginInput,
  validateRegisterInput,
} from '../validators/authValidator.js';

const COOKIE_NAME = 'access_token';

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    path: '/',
  };
}

export function createAuthController({ authService }) {
  return {
    async register(req, res, next) {
      try {
        const input = validateRegisterInput(req.body);
        const { token, user } = await authService.register(input);

        res.cookie(COOKIE_NAME, token, getCookieOptions());
        res.status(201).json({
          message: 'Registration successful',
          token,
          user,
        });
      } catch (error) {
        next(error);
      }
    },

    async login(req, res, next) {
      try {
        const input = validateLoginInput(req.body);
        const { token, user } = await authService.login(input);

        res.cookie(COOKIE_NAME, token, getCookieOptions());
        res.status(200).json({
          message: 'Login successful',
          token,
          user,
        });
      } catch (error) {
        next(error);
      }
    },

    async logout(_req, res) {
      res.clearCookie(COOKIE_NAME, {
        ...getCookieOptions(),
        maxAge: undefined,
      });
      res.status(200).json({
        message: 'Logged out successfully',
      });
    },

    async me(req, res, next) {
      try {
        const user = await authService.getProfile(req.user.user_id);
        res.status(200).json({ user });
      } catch (error) {
        next(error);
      }
    },
  };
}
