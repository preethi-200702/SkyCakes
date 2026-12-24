import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const signToken = (userId) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id: userId }, jwtSecret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Registers a new customer account. Public registration always forces role = 'customer'.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Name, email, and password are required'));
    }

    if (typeof password !== 'string' || password.length < 8) {
      res.status(400);
      return next(new Error('Password must be at least 8 characters'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      res.status(409);
      return next(new Error('An account with this email already exists'));
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: 'customer',
    });

    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a user by email and password and returns a signed JWT.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      res.status(400);
      return next(new Error('Email and password are required'));
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(String(password)))) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const token = signToken(user._id);

    return res.status(200).json({
      success: true,
      token,
      user: formatSafeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 * Returns the authenticated user's safe profile.
 */
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatSafeUser(req.user),
  });
};
