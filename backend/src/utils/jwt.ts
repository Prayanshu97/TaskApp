import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET || 'access_secret';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'refresh_secret';

export function createAccessToken(payload: object) {
  return jwt.sign(payload, ACCESS_SECRET as jwt.Secret, { expiresIn: '15m' });
}

export function createRefreshToken(payload: object) {
  return jwt.sign(payload, REFRESH_SECRET as jwt.Secret, { expiresIn: '7d' });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, ACCESS_SECRET);
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, REFRESH_SECRET);
}
