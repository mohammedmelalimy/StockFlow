import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';

// Generate access token
export const generateAccessToken = (userId, sessionId, expiresAt) => {
  const now = Math.floor(Date.now() / 1000);
  const sessionExpiration = Math.floor(expiresAt.getTime() / 1000);

  const exp = Math.min(now + Number(process.env.JWT_ACCESS_EXPIRES_IN), sessionExpiration);

  return jwt.sign(
    {
      userId: userId.toString(),
      sessionId: sessionId.toString(),
      exp
    },
    process.env.JWT_ACCESS_SECRET,
    {
      algorithm: 'HS256'
    }
  );
};

// Verify access token
export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256']
  });
};

// Generate refresh token
export const generateRefreshToken = (userId, sessionId, expiresAt) => {
  return jwt.sign(
    {
      userId: userId.toString(),
      sessionId: sessionId.toString(),
      jti: randomUUID(),
      exp: Math.floor(expiresAt.getTime() / 1000)
    },
    process.env.JWT_REFRESH_SECRET,
    {
      algorithm: 'HS256'
    }
  );
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
    algorithms: ['HS256']
  });
};
