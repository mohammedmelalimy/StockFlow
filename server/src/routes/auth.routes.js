import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { registerSchema , loginSchema } from '../validations/auth.validation.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Validate registration data before executing the controller
router.post('/register', validate(registerSchema), authController.register);

// Validate login data before executing the controller
router.post('/login', validate(loginSchema), authController.login);

// Get the current authenticated user
router.get('/me', authenticate , authController.getMe);


export default router;
