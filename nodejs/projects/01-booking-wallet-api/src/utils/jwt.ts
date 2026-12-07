import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthUser } from '../types/api';

// [Step 06: Auth & RBAC] Sign and verify stateless JWT access tokens
export function signAccessToken(payload: AuthUser): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyAccessToken(token: string): AuthUser {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (typeof decoded === 'string' || !decoded.userId || !decoded.email || !decoded.role) {
    throw new Error('Invalid token payload');
  }

  return {
    userId: String(decoded.userId),
    email: String(decoded.email),
    role: decoded.role === 'admin' ? 'admin' : 'user',
  };
}
