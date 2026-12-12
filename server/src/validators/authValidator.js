import { AppError } from '../utils/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and sanitizes registration payload.
 */
export function validateRegisterInput(body) {
  const { name, email, password } = body ?? {};

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    throw new AppError('Name, email, and password are required', 400);
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!trimmedName || !normalizedEmail || !password) {
    throw new AppError('Name, email, and password are required', 400);
  }

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    throw new AppError('Name must be between 2 and 100 characters', 400);
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address', 400);
  }

  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters long', 400);
  }

  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    throw new AppError(
      'Password must include at least one uppercase letter, one lowercase letter, and one number',
      400
    );
  }

  return {
    name: trimmedName,
    email: normalizedEmail,
    password,
  };
}

/**
 * Validates and sanitizes login payload.
 */
export function validateLoginInput(body) {
  const { email, password } = body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Email and password are required', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new AppError('Email and password are required', 400);
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address', 400);
  }

  return {
    email: normalizedEmail,
    password,
  };
}
