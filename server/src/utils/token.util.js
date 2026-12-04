import crypto from 'node:crypto';

// Hash a token using SHA-256
export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

// Generate a six-digit OTP
export const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP using HMAC-SHA256
export const hashOTP = (userId, otp) => {
  return crypto
    .createHmac('sha256', process.env.OTP_HASH_SECRET)
    .update(`${userId}:${otp}`)
    .digest('hex');
};

// Generate a secure password reset token
export const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};
