import jwt from 'jsonwebtoken';

export const generateToken = (userId) => {
  return jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
    algorithm: 'HS256'
  });
};
export const verifyToken = (token)=>{ return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })};