import mongoose from 'mongoose';
import User from '../models/user.model.js';
import { verifyAccessToken } from '../utils/jwt.util.js';
import AppError from '../utils/AppError.js';
import RefreshSession from '../models/refresh-session.model.js';


export const authenticate = async (req, res, next) => {
  try {
    // Extract authorization header
    const authHeader = req.headers.authorization;

    // Check authorization scheme
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401);
    }

    // Extract token
    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AppError('Authentication required', 401);
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Validate user ID
    if (!mongoose.isObjectIdOrHexString(decoded.userId)) {
      throw new AppError('Invalid token', 401);
    }

    // Find the current user
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new AppError('User no longer exists', 401);
    }

    // Check account status
    if (!user.isActive) {
      throw new AppError('Access denied', 403);
    }

    // Validate the session ID
    if (!mongoose.isObjectIdOrHexString(decoded.sessionId)) {
      throw new AppError('Invalid session', 401);
    }

    // Check whether the session is still active
    const session = await RefreshSession.findOne({
      _id: decoded.sessionId,
      userId: user._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    }).select('_id');

    if (!session) {
      throw new AppError('Session expired or revoked', 401);
    }

    // Attach authenticated user to the request
    req.user = user;

    next();
  } catch (error) {
    // Handle expired tokens
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired', 401));
    }

    // Handle invalid tokens
    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return next(new AppError('Invalid token', 401));
    }

    // Forward other errors
    next(error);
  }
};
