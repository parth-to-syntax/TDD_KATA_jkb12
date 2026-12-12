import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';
import { comparePassword, hashPassword } from '../utils/password.js';

function toSafeUser(user) {
  return {
    user_id: user.user_id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

export function createAuthService({
  userRepository,
  jwtSecret,
  jwtExpiresIn = '1d',
}) {
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is required to initialize authService');
  }

  return {
    async register({ name, email, password }) {
      const existingUser = await userRepository.findByEmail(email);
      if (existingUser) {
        throw new AppError('An account with this email already exists', 409);
      }

      const passwordHash = await hashPassword(password);
      const createdUser = await userRepository.createUser({
        name,
        email,
        passwordHash,
        role: 'USER',
      });

      const token = signToken(
        { userId: createdUser.user_id, role: createdUser.role },
        jwtSecret,
        jwtExpiresIn
      );

      return {
        token,
        user: toSafeUser(createdUser),
      };
    },

    async login({ email, password }) {
      const user = await userRepository.findByEmail(email);
      if (!user) {
        throw new AppError('Invalid email or password', 401);
      }

      const isPasswordValid = await comparePassword(password, user.password_hash);
      if (!isPasswordValid) {
        throw new AppError('Invalid email or password', 401);
      }

      const token = signToken(
        { userId: user.user_id, role: user.role },
        jwtSecret,
        jwtExpiresIn
      );

      return {
        token,
        user: toSafeUser(user),
      };
    },

    async getProfile(userId) {
      const user = await userRepository.findById(userId);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      return toSafeUser(user);
    },
  };
}
