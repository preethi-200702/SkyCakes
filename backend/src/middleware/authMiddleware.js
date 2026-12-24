import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

/**
 * Verifies the Bearer JWT from the Authorization header and attaches req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401);
      return next(new Error('Authentication required: missing token'));
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      res.status(500);
      return next(new Error('Server authentication configuration error'));
    }

    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401);
      return next(new Error('Authentication failed: user not found'));
    }

    req.user = user;
    return next();
  } catch (error) {
    res.status(401);
    return next(new Error('Authentication failed: invalid or expired token'));
  }
};

/**
 * Restricts route access to authenticated users with the admin role.
 */
export const authorizeAdmin = (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return next(new Error('Authentication required'));
  }

  if (req.user.role !== 'admin') {
    res.status(403);
    return next(new Error('Forbidden: admin access required'));
  }

  return next();
};
