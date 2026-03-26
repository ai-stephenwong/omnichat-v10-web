import { getPrisma } from '../config/database';
import { notFound, forbidden, unprocessable } from '../utils/errors';
import { formatUserResponse } from './auth.service';
import { UpdateUserInput, UpdatePermissionsInput } from '../validators/users.validator';
import { parseOffsetPagination, buildPaginationMeta, getSkip } from '../utils/pagination';
import { LocaleCode as PrismaLocaleCode } from '@prisma/client';

const LOCALE_MAP: Record<string, PrismaLocaleCode> = {
  'en': 'en', 'en-hk': 'en_hk', 'en-sea': 'en_sea',
  'zh-hk': 'zh_hk', 'zh-tw': 'zh_tw', 'zh-cn': 'zh_cn', 'ja': 'ja',
};

export async function listUsers(query: {
  page?: string | number;
  limit?: string | number;
  role?: string;
  isActive?: string;
  search?: string;
}) {
  const prisma = getPrisma();
  const { page, limit } = parseOffsetPagination(query);

  const where: Record<string, unknown> = {};
  if (query.role) where.role = query.role;
  if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
  if (query.search) {
    where.OR = [
      { fullName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: getSkip(page, limit),
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { languagePermissions: true, pageGroupPermissions: true },
    }),
    prisma.user.count({ where }),
  ]);

  const LOCALE_REVERSE: Record<string, string> = {
    'en': 'en', 'en_hk': 'en-hk', 'en_sea': 'en-sea',
    'zh_hk': 'zh-hk', 'zh_tw': 'zh-tw', 'zh_cn': 'zh-cn', 'ja': 'ja',
  };

  const data = users.map(user => ({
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
  }));

  return { data, meta: buildPaginationMeta(page, limit, total) };
}

export async function getUser(userId: string) {
  return formatUserResponse(userId);
}

export async function updateUser(targetId: string, actorId: string, actorRole: string, input: UpdateUserInput) {
  const prisma = getPrisma();

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw notFound('User', targetId);

  // Non-super-admins can only update their own name
  if (actorRole !== 'super_admin' && actorId !== targetId) {
    throw forbidden('Only Super Admin can update other users');
  }
  if (actorRole !== 'super_admin' && (input.role || input.isActive !== undefined)) {
    throw forbidden('Only Super Admin can change role or active status');
  }

  await prisma.user.update({
    where: { id: targetId },
    data: {
      ...(input.name !== undefined && { fullName: input.name }),
      ...(input.role !== undefined && { role: input.role }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });

  return formatUserResponse(targetId);
}

export async function deactivateUser(targetId: string, actorId: string) {
  const prisma = getPrisma();

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw notFound('User', targetId);

  if (targetId === actorId) {
    throw unprocessable('You cannot deactivate yourself');
  }

  // Last super admin protection
  if (target.role === 'super_admin') {
    const superAdminCount = await prisma.user.count({
      where: { role: 'super_admin', isActive: true },
    });
    if (superAdminCount <= 1) {
      throw unprocessable('Cannot deactivate the last active Super Admin', 'LAST_SUPER_ADMIN');
    }
  }

  await prisma.user.update({
    where: { id: targetId },
    data: { isActive: false },
  });

  // Revoke all refresh tokens
  await prisma.refreshToken.updateMany({
    where: { userId: targetId, revoked: false },
    data: { revoked: true },
  });
}

export async function updatePermissions(targetId: string, input: UpdatePermissionsInput) {
  const prisma = getPrisma();

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw notFound('User', targetId);

  if (target.role !== 'normal_user') {
    throw unprocessable('Permissions can only be set for normal_user role');
  }

  // Replace all language permissions
  await prisma.userLanguagePermission.deleteMany({ where: { userId: targetId } });
  if (input.allowed_locales.length > 0) {
    await prisma.userLanguagePermission.createMany({
      data: input.allowed_locales.map(locale => ({
        userId: targetId,
        locale: LOCALE_MAP[locale] || locale as PrismaLocaleCode,
      })),
    });
  }

  // Replace all page group permissions
  await prisma.userPageGroupPermission.deleteMany({ where: { userId: targetId } });
  if (input.allowed_page_groups.length > 0) {
    await prisma.userPageGroupPermission.createMany({
      data: input.allowed_page_groups.map(pg => ({
        userId: targetId,
        pageGroup: pg,
      })),
    });
  }

  return formatUserResponse(targetId);
}
