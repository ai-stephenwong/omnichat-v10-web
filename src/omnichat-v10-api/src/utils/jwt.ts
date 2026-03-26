import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env';
import { JwtPayload, PreviewJwtPayload, LocaleCode } from '../types';

export function signAccessToken(payload: { sub: string; email: string; role: string }): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRY,
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  const env = getEnv();
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
}

export function signRefreshToken(payload: { sub: string; jti: string }): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  });
}

export function verifyRefreshToken(token: string): { sub: string; jti: string } {
  const env = getEnv();
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string; jti: string };
}

export function signPreviewToken(pageId: string, locale: LocaleCode): string {
  const env = getEnv();
  return jwt.sign({ pageId, locale }, env.JWT_PREVIEW_SECRET, {
    expiresIn: 900, // 15 minutes
  });
}

export function verifyPreviewToken(token: string): PreviewJwtPayload {
  const env = getEnv();
  return jwt.verify(token, env.JWT_PREVIEW_SECRET) as PreviewJwtPayload;
}

export function signMfaToken(userId: string): string {
  const env = getEnv();
  return jwt.sign({ sub: userId, purpose: 'mfa' }, env.JWT_MFA_SECRET, {
    expiresIn: 300, // 5 minutes
  });
}

export function verifyMfaToken(token: string): { sub: string; purpose: string } {
  const env = getEnv();
  return jwt.verify(token, env.JWT_MFA_SECRET) as { sub: string; purpose: string };
}
