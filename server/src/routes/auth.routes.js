import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  verifyOTPSchema,
  resetPasswordSchema,
  changePasswordSchema
} from '../validations/auth.validation.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { rateLimit } from 'express-rate-limit';


const rateLimitMessage = {
  success: false,
  message: 'Too many requests. Please try again later'
};

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: rateLimitMessage
});

const forgotPasswordEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => req.body.email,
  message: rateLimitMessage
});

const verifyOTPLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  message: rateLimitMessage
});

const verifyOTPEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 15,
  keyGenerator: (req) => req.body.email,
  message: rateLimitMessage
});

const resetPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: rateLimitMessage
});

const changePasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user._id.toString(),
  message: rateLimitMessage
});
const router = express.Router();

// Validate registration data before executing the controller
router.post('/register', validate(registerSchema), authController.register);

// Validate login data before executing the controller
router.post('/login', validate(loginSchema), authController.login);

// Get the current authenticated user
router.get('/me', authenticate , authController.getMe);

router.post('/refresh', validate(refreshSchema), authController.refresh);

router.post('/logout', validate(refreshSchema), authController.logout);

router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  forgotPasswordEmailLimiter,
  authController.forgotPassword
);

router.post(
  '/verify-otp',
  verifyOTPLimiter,
  validate(verifyOTPSchema),
  verifyOTPEmailLimiter,
  authController.verifyOTP
);

router.post(
  '/reset-password',
  resetPasswordLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

router.patch(
  '/change-password',
  authenticate,
  changePasswordLimiter,
  validate(changePasswordSchema),
  authController.changePassword
);

export default router;
