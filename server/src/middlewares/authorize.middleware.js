import AppError from '../utils/AppError.js';

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Ensure the user is authenticated
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Check if the user has an allowed role
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }

    next();
  };
};
