import { PrismaClient, User, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class UserRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        languagePermissions: true,
        pageGroupPermissions: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        languagePermissions: true,
        pageGroupPermissions: true,
      },
    });
  }

  async findMany(params: {
    page: number;
    limit: number;
    role?: string;
    isActive?: boolean;
    search?: string;
  }) {
    const where: Prisma.UserWhereInput = {};

    if (params.role) {
      where.role = params.role as User['role'];
    }
    if (params.isActive !== undefined) {
      where.isActive = params.isActive;
    }
    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          languagePermissions: true,
          pageGroupPermissions: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data, total };
  }

  async create(data: Prisma.UserCreateInput) {
    return this.prisma.user.create({
      data,
      include: {
        languagePermissions: true,
        pageGroupPermissions: true,
      },
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        languagePermissions: true,
        pageGroupPermissions: true,
      },
    });
  }

  async countActiveSuperAdmins(): Promise<number> {
    return this.prisma.user.count({
      where: { role: 'super_admin', isActive: true },
    });
  }

  async updatePermissions(
    userId: string,
    locales: string[],
    pageGroups: string[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.userLanguagePermission.deleteMany({ where: { userId } });
      await tx.userPageGroupPermission.deleteMany({ where: { userId } });

      if (locales.length > 0) {
        await tx.userLanguagePermission.createMany({
          data: locales.map((locale) => ({
            userId,
            locale: locale as never,
          })),
        });
      }

      if (pageGroups.length > 0) {
        await tx.userPageGroupPermission.createMany({
          data: pageGroups.map((pageGroup) => ({
            userId,
            pageGroup,
          })),
        });
      }

      return tx.user.findUnique({
        where: { id: userId },
        include: {
          languagePermissions: true,
          pageGroupPermissions: true,
        },
      });
    });
  }

  async incrementFailedLoginCount(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: {
        failedLoginCount: { increment: 1 },
      },
    });
  }

  async resetFailedLoginCount(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
      },
    });
  }

  async lockAccount(id: string, until: Date) {
    return this.prisma.user.update({
      where: { id },
      data: { lockedUntil: until },
    });
  }
}
