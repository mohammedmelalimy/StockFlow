import mongoose from 'mongoose';
import Organization from '../models/organization.model.js';
import User from '../models/user.model.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import AppError from '../utils/AppError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
} from '../utils/jwt.util.js';
import RefreshSession from '../models/refresh-session.model.js';
import PasswordReset from '../models/password-reset.model.js';

import { hashToken, generateOTP, hashOTP, generateResetToken ,encryptRotationResult,
decryptRotationResult } from '../utils/token.util.js';

import { sendOTPEmail } from './email.service.js';

// Handle new organization and owner registration
export const register = async ({ name, email, password, companyName }) => {
  // Step 1: Normalize the email address
  email = email.trim().toLowerCase();

  // Step 2: Check if the email is already registered
  const existingUser = await User.findOne({ email });

  // Prevent duplicate registration
  if (existingUser) {
    throw new AppError('Email already exists', 409);
  }

  // Step 3: Hash the password
  const hashedPassword = await hashPassword(password);

  // Step 4: Create a database session
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(async () => {
      // Step 5: Create the organization
      const [organization] = await Organization.create([{ name: companyName }], { session });

      // Create the owner of the new organization
      const [user] = await User.create(
        [
          {
            name,
            email,
            password: hashedPassword,
            role: 'owner',
            organizationId: organization._id
          }
        ],
        { session }
      );
      // Return safe user data
      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      };
    });
  } finally {
    // Always release the session
    await session.endSession();
  }
};

export const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail
  }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Access denied', 403);
  }

  // Generate a unique session ID
  const sessionId = new mongoose.Types.ObjectId();

  // Calculate the fixed session expiration date
  const expiresAt = new Date(Date.now() + Number(process.env.JWT_REFRESH_EXPIRES_IN) * 1000);

  // Generate access and refresh tokens
  const accessToken = generateAccessToken(user._id, sessionId, expiresAt);

  const refreshToken = generateRefreshToken(user._id, sessionId, expiresAt);

  // Save the refresh session
  await RefreshSession.create({
    _id: sessionId,
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt
  });

  // Return tokens and safe user data
  return {
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId
    }
  };
};

const ROTATION_GRACE_MS = 15 * 1000;

export const refresh = async ({ refreshToken }) => {
  let decoded;

  // 1. Verify refresh token
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Refresh token expired', 401);
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      throw new AppError('Invalid refresh token', 401);
    }

    throw error;
  }

  const { userId, sessionId, jti } = decoded;

  if (
    !mongoose.isObjectIdOrHexString(userId) ||
    !mongoose.isObjectIdOrHexString(sessionId) ||
    typeof jti !== 'string' ||
    !jti
  ) {
    throw new AppError('Invalid refresh token', 401);
  }

  // 2. Check user
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  if (!user.isActive) {
    throw new AppError('Access denied', 403);
  }

  const incomingTokenHash = hashToken(refreshToken);

  const activeSessionFilter = () => ({
    _id: sessionId,
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() }
  });

  // 3. Handle concurrent refresh requests
  for (let attempt = 0; attempt < 3; attempt++) {
    const session = await RefreshSession.findOne(activeSessionFilter()).select(
      '+tokenHash +previousTokenHash +rotationResult'
    );

    if (!session) {
      throw new AppError('Session expired or revoked', 401);
    }

    const now = Date.now();

    const isCurrentToken = session.tokenHash === incomingTokenHash;

    const isPreviousToken = session.previousTokenHash === incomingTokenHash;

    const isWithinGracePeriod =
      session.rotationGraceUntil && session.rotationGraceUntil.getTime() > now;

    // 4. Idempotent rotation
    if ((isCurrentToken || isPreviousToken) && isWithinGracePeriod && session.rotationResult) {
      console.log('[AUTH] Rotation result reused');

      return decryptRotationResult(session.rotationResult);
    }

    // 5. Reuse detection
    if (!isCurrentToken) {
      const result = await RefreshSession.updateOne(
        {
          ...activeSessionFilter(),
          tokenHash: session.tokenHash
        },
        {
          $set: {
            revokedAt: new Date(),
            rotationResult: null
          }
        }
      );

      if (result.matchedCount === 0) {
        continue;
      }

      throw new AppError('Invalid refresh token or session revoked', 401);
    }

    // 6. Generate new tokens
    const tokens = {
      accessToken: generateAccessToken(userId, sessionId, session.expiresAt),

      refreshToken: generateRefreshToken(userId, sessionId, session.expiresAt)
    };

    // 7. Atomic rotation
    const result = await RefreshSession.updateOne(
      {
        ...activeSessionFilter(),
        tokenHash: incomingTokenHash
      },
      {
        $set: {
          tokenHash: hashToken(tokens.refreshToken),

          previousTokenHash: incomingTokenHash,

          rotationGraceUntil: new Date(now + ROTATION_GRACE_MS),

          rotationResult: encryptRotationResult(tokens)
        }
      }
    );

    if (result.matchedCount === 1) {
      console.log('[AUTH] Token rotation completed');

      return tokens;
    }

    // Another request completed the rotation.
    // Read the session again.
  }

  throw new AppError('Unable to refresh session. Please try again', 503);
};

export const logout = async ({ refreshToken }) => {
  let decoded;

  // Verify the refresh token
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (error) {
    if (
      error.name === 'TokenExpiredError' ||
      error.name === 'JsonWebTokenError' ||
      error.name === 'NotBeforeError'
    ) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    throw error;
  }

  const { userId, sessionId } = decoded;

  // Validate the token payload
  if (!mongoose.isObjectIdOrHexString(userId) || !mongoose.isObjectIdOrHexString(sessionId)) {
    throw new AppError('Invalid refresh token', 401);
  }

  // Revoke the session
  await RefreshSession.updateOne(
    {
      _id: sessionId,
      userId,
      revokedAt: null
    },
    {
      $set: {
        revokedAt: new Date()
      }
    }
  );
};

export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    isActive: true
  });

  // Prevent account enumeration
  if (!user) return;

  const otp = generateOTP();
  const otpHash = hashOTP(user._id, otp);

  const now = new Date();

  const resendAllowedAt = new Date(now.getTime() - 60 * 1000);

  try {
    // Replace the previous OTP atomically
    await PasswordReset.updateOne(
      {
        userId: user._id,
        otpSentAt: { $lte: resendAllowedAt },
        otpHash: { $ne: otpHash }
      },
      {
        $set: {
          userId: user._id,
          otpHash,
          otpAttempts: 0,
          otpSentAt: now,
          resetTokenHash: null,
          expiresAt: new Date(now.getTime() + 5 * 60 * 1000)
        }
      },
      {
        upsert: true
      }
    );
  } catch (error) {
    // Resend cooldown or concurrent request
    if (error.code === 11000) return;

    throw error;
  }

  try {
    await sendOTPEmail(user.email, otp);
  } catch {
    console.error('Password reset email delivery failed');
  }
};

export const verifyOTP = async ({ email, otp }) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase(),
    isActive: true
  });

  if (!user) {
    throw new AppError('Invalid or expired OTP', 400);
  }

  const otpHash = hashOTP(user._id, otp);

  const resetToken = generateResetToken();

  // Verify and consume the OTP atomically
  const resetRequest = await PasswordReset.findOneAndUpdate(
    {
      userId: user._id,
      otpHash,
      otpAttempts: { $lt: 5 },
      expiresAt: { $gt: new Date() }
    },
    {
      $set: {
        otpHash: null,
        resetTokenHash: hashToken(resetToken),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
      }
    }
  );

  if (!resetRequest) {
    // Count failed attempts
    await PasswordReset.updateOne(
      {
        userId: user._id,
        otpHash: {
          $type: 'string',
          $ne: otpHash
        },
        otpAttempts: { $lt: 5 },
        expiresAt: { $gt: new Date() }
      },
      {
        $inc: {
          otpAttempts: 1
        }
      }
    );

    throw new AppError('Invalid or expired OTP', 400);
  }

  return { resetToken };
};

export const resetPassword = async ({ resetToken, newPassword }) => {
  const resetTokenHash = hashToken(resetToken);

  const hashedPassword = await hashPassword(newPassword);

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      // Find and consume the reset token
      const resetRequest = await PasswordReset.findOneAndDelete(
        {
          resetTokenHash,
          otpHash: null,
          expiresAt: { $gt: new Date() }
        },
        { session }
      );

      if (!resetRequest) {
        throw new AppError('Invalid or expired reset token', 400);
      }

      // Update user password
      const result = await User.updateOne(
        {
          _id: resetRequest.userId,
          isActive: true
        },
        {
          $set: {
            password: hashedPassword
          }
        },
        { session }
      );

      if (result.matchedCount === 0) {
        throw new AppError('Password reset failed', 400);
      }

      // Revoke all existing user sessions
      await RefreshSession.updateMany(
        {
          userId: resetRequest.userId,
          revokedAt: null
        },
        {
          $set: {
            revokedAt: new Date()
          }
        },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  // Find the current user
  const user = await User.findById(userId).select('+password');

  if (!user || !user.isActive) {
    throw new AppError('Access denied', 403);
  }

  // Verify the current password
  const isPasswordValid = await comparePassword(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 400);
  }

  // Hash the new password
  const hashedPassword = await hashPassword(newPassword);

  // Start a database transaction
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      // Update the user password
      const result = await User.updateOne(
        {
          _id: userId,
          password: user.password,
          isActive: true
        },
        {
          $set: {
            password: hashedPassword
          }
        },
        { session }
      );

      if (result.matchedCount === 0) {
        throw new AppError('Unable to change password. Please try again', 409);
      }

      // Delete existing password reset requests
      await PasswordReset.deleteOne({ userId }, { session });

      // Revoke all active user sessions
      await RefreshSession.updateMany(
        {
          userId,
          revokedAt: null
        },
        {
          $set: {
            revokedAt: new Date()
          }
        },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
};