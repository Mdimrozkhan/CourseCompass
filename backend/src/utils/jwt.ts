import jwt, { type SignOptions, type Secret } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayload {
  id: string;
  role: 'admin';
}

export function signToken(payload: JwtPayload, expiresIn: SignOptions['expiresIn'] = '1d') {
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, env.JWT_SECRET as Secret, options);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET as Secret) as JwtPayload;
}
