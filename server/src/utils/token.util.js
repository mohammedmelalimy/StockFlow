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

const getRotationKey = () => {
  const key = process.env.ROTATION_ENCRYPTION_KEY;

  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error('Invalid rotation encryption key');
  }

  return Buffer.from(key, 'hex');
};

export const encryptRotationResult = (tokens) => {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv('aes-256-gcm', getRotationKey(), iv);

  const encrypted = Buffer.concat([cipher.update(JSON.stringify(tokens), 'utf8'), cipher.final()]);

  const tag = cipher.getAuthTag();

  return [iv, tag, encrypted].map((part) => part.toString('hex')).join('.');
};

export const decryptRotationResult = (value) => {
  const [iv, tag, encrypted] = value.split('.').map((part) => Buffer.from(part, 'hex'));

  const decipher = crypto.createDecipheriv('aes-256-gcm', getRotationKey(), iv);

  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

  return JSON.parse(decrypted.toString('utf8'));
};