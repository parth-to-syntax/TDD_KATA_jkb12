import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.access_token) {
    return req.cookies.access_token;
  }
  return null;
}

/**
 * Verifies JWT signature and expiration, then attaches the authenticated user to req.user.
 */
export function authenticate({ jwtSecret, userRepository }) {
  return async (req, _res, next) => {
    try {
      const token = extractToken(req);
      if (!token) {
        throw new AppError('Authentication required', 401);
      }

      let payload;
      try {
        payload = verifyToken(token, jwtSecret);
      } catch {
        throw new AppError('Invalid or expired token', 401);
      }

      const user = await userRepository.findById(payload.userId);
      if (!user) {
        throw new AppError('Authentication required', 401);
      }

      req.user = {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Restricts route access to users whose role is in allowedRoles.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden: insufficient permissions', 403));
    }

    return next();
  };
}
