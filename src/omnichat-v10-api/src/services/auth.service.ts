import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { getPrisma } from '../config/database';
import { hashPassword, verifyPassword, validatePasswordComplexity } from '../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken, signMfaToken, verifyMfaToken } from '../utils/jwt';
import { badRequest, unauthorized, forbidden, conflict, notFound, unprocessable } from '../utils/errors';
import { RegisterInput, LoginInput } from '../validators/auth.validator';
import { LocaleCode as PrismaLocaleCode, UserRole } from '@prisma/client';

const LOCALE_MAP: Record<string, PrismaLocaleCode> = {
  'en': 'en',
  'en-hk': 'en_hk',
  'en-sea': 'en_sea',
  'zh-hk': 'zh_hk',
  'zh-tw': 'zh_tw',
  'zh-cn': 'zh_cn',
  'ja': 'ja',
};

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function registerUser(input: RegisterInput, actorRole: string) {
  const prisma = getPrisma();

  // Only super_admin can register users
  if (actorRole !== 'super_admin') {
    throw forbidden('Only Super Admin can register users');
  }

  const complexity = validatePasswordComplexity(input.password);
  if (complexity) {
    throw badRequest(complexity);
  }

  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw conflict('A user with this email already exists', 'DUPLICATE_EMAIL');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      fullName: input.name,
      role: input.role as UserRole,
      emailVerified: false,
    },
  });

  // Create language permissions for normal_user
  if (input.role === 'normal_user' && input.allowed_locales?.length) {
    await prisma.userLanguagePermission.createMany({
      data: input.allowed_locales.map(locale => ({
        userId: user.id,
        locale: LOCALE_MAP[locale] || locale as PrismaLocaleCode,
      })),
    });
  }

  // Create page group permissions for normal_user
  if (input.role === 'normal_user' && input.allowed_page_groups?.length) {
    await prisma.userPageGroupPermission.createMany({
      data: input.allowed_page_groups.map(pg => ({
        userId: user.id,
        pageGroup: pg,
      })),
    });
  }

  return formatUserResponse(user.id);
}

export async function loginUser(input: LoginInput) {
  const prisma = getPrisma();

  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.isActive) {
    throw unauthorized('Invalid email or password');
  }

  // Check account lockout
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw unauthorized('Account is temporarily locked. Try again later.');
  }

  const passwordValid = await verifyPassword(user.passwordHash, input.password);
  if (!passwordValid) {
    // Increment failed login count
    const failedCount = user.failedLoginCount + 1;
    const lockedUntil = failedCount >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;

    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: failedCount, lockedUntil },
    });

    throw unauthorized('Invalid email or password');
  }

  // Reset failed login count
  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginCount: 0, lockedUntil: null },
  });

  // Check if MFA is enabled
  if (user.mfaEnabled) {
    const mfaToken = signMfaToken(user.id);
    return {
      mfa_required: true,
      mfa_token: mfaToken,
      access_token: '',
      token_type: 'bearer' as const,
      expires_in: 0,
    };
  }

  return generateTokens(user);
}

export async function refreshTokens(refreshTokenValue: string) {
  const prisma = getPrisma();

  let payload: { sub: string; jti: string };
  try {
    payload = verifyRefreshToken(refreshTokenValue);
  } catch {
    throw unauthorized('Invalid or expired refresh token');
  }

  const tokenHash = hashToken(refreshTokenValue);
  const storedToken = await prisma.refreshToken.findFirst({
    where: { id: payload.jti, tokenHash, revoked: false },
    include: { user: true },
  });

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw unauthorized('Invalid or expired refresh token');
  }

  if (!storedToken.user.isActive) {
    throw unauthorized('Account is deactivated');
  }

  // Revoke old token
  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { revoked: true },
  });

  // Generate new tokens
  return generateTokens(storedToken.user);
}

export async function logoutUser(userId: string, refreshTokenValue?: string) {
  const prisma = getPrisma();

  if (refreshTokenValue) {
    const tokenHash = hashToken(refreshTokenValue);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revoked: false },
      data: { revoked: true },
    });
  } else {
    // Revoke all tokens for this user
    await prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    });
  }
}

export async function verifyMfaCode(mfaToken: string, code: string) {
  const prisma = getPrisma();

  let payload: { sub: string; purpose: string };
  try {
    payload = verifyMfaToken(mfaToken);
  } catch {
    throw unauthorized('Invalid or expired MFA token');
  }

  if (payload.purpose !== 'mfa') {
    throw unauthorized('Invalid MFA token');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.mfaEnabled || !user.mfaSecret) {
    throw unauthorized('MFA not configured');
  }

  // Verify TOTP code (simplified — in production use otplib)
  const { authenticator } = await import('otplib');
  const isValid = authenticator.check(code, user.mfaSecret);
  if (!isValid) {
    throw badRequest('Invalid MFA code', { code: 'INVALID_MFA_CODE' });
  }

  return generateTokens(user);
}

export async function setupMfa(userId: string) {
  const prisma = getPrisma();
  const { authenticator } = await import('otplib');

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw notFound('User', userId);
  if (user.mfaEnabled) throw conflict('MFA is already enabled');

  const secret = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(user.email, 'OmniChat CMS', secret);

  // Store secret (will be confirmed when user verifies first code)
  await prisma.user.update({
    where: { id: userId },
    data: { mfaSecret: secret },
  });

  return {
    secret,
    qr_code_uri: otpauthUrl,
  };
}

export async function confirmMfaSetup(userId: string, code: string) {
  const prisma = getPrisma();
  const { authenticator } = await import('otplib');

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.mfaSecret) throw badRequest('MFA setup not initiated');
  if (user.mfaEnabled) throw conflict('MFA is already enabled');

  const isValid = authenticator.check(code, user.mfaSecret);
  if (!isValid) throw badRequest('Invalid MFA code', { code: 'INVALID_MFA_CODE' });

  await prisma.user.update({
    where: { id: userId },
    data: { mfaEnabled: true },
  });

  return generateTokens(user);
}

export async function disableMfa(userId: string, code: string) {
  const prisma = getPrisma();
  const { authenticator } = await import('otplib');

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw notFound('User', userId);
  if (!user.mfaEnabled || !user.mfaSecret) throw badRequest('MFA is not enabled');

  const isValid = authenticator.check(code, user.mfaSecret);
  if (!isValid) throw badRequest('Invalid MFA code', { code: 'INVALID_MFA_CODE' });

  await prisma.user.update({
    where: { id: userId },
    data: { mfaEnabled: false, mfaSecret: null },
  });
}

async function generateTokens(user: { id: string; email: string; role: UserRole; fullName?: string | null }) {
  const prisma = getPrisma();

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  const refreshTokenId = uuidv4();
  const refreshToken = signRefreshToken({ sub: user.id, jti: refreshTokenId });
  const refreshTokenHash = hashToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      id: refreshTokenId,
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    access_token: accessToken,
    token_type: 'bearer' as const,
    expires_in: 900,
    refresh_token: refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.fullName || user.email.split('@')[0],
      role: user.role,
    },
  };
}

export async function formatUserResponse(userId: string) {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      languagePermissions: true,
      pageGroupPermissions: true,
    },
  });

  if (!user) throw notFound('User', userId);

  const LOCALE_REVERSE: Record<string, string> = {
    'en': 'en',
    'en_hk': 'en-hk',
    'en_sea': 'en-sea',
    'zh_hk': 'zh-hk',
    'zh_tw': 'zh-tw',
    'zh_cn': 'zh-cn',
    'ja': 'ja',
  };

  return {
    id: user.id,
    email: user.email,
    name: user.fullName,
    role: user.role,
    isActive: user.isActive,
    isEmailVerified: user.emailVerified,
    isMfaEnabled: user.mfaEnabled,
    allowed_locales: user.role === 'normal_user'
      ? user.languagePermissions.map(lp => LOCALE_REVERSE[lp.locale] || lp.locale)
      : null,
    allowed_page_groups: user.role === 'normal_user'
      ? user.pageGroupPermissions.map(pg => pg.pageGroup)
      : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
