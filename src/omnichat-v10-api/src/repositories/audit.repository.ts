import { PrismaClient, Prisma } from '@prisma/client';
import { getPrisma } from '../config/database';

export class AuditRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || getPrisma();
  }

  async create(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return this.prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action as never,
        entityType: data.entityType,
        entityId: data.entityId,
        before: data.before as Prisma.InputJsonValue ?? Prisma.DbNull,
        after: data.after as Prisma.InputJsonValue ?? Prisma.DbNull,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });
  }

  async findMany(params: {
    cursor?: string;
    limit: number;
    action?: string;
    actorId?: string;
    resourceType?: string;
    resourceId?: string;
    from?: string;
    to?: string;
  }) {
    const where: Prisma.AuditLogWhereInput = {};

    if (params.action) {
      where.action = params.action as never;
    }
    if (params.actorId) {
      where.userId = params.actorId;
    }
    if (params.resourceType) {
      where.entityType = params.resourceType;
    }
    if (params.resourceId) {
      where.entityId = params.resourceId;
    }
    if (params.from || params.to) {
      where.createdAt = {};
      if (params.from) where.createdAt.gte = new Date(params.from);
      if (params.to) where.createdAt.lte = new Date(params.to);
    }

    const findArgs: Prisma.AuditLogFindManyArgs = {
      where,
      take: params.limit + 1, // Fetch one extra for cursor check
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, fullName: true, role: true } },
      },
    };

    if (params.cursor) {
      findArgs.cursor = { id: params.cursor };
      findArgs.skip = 1; // Skip the cursor item
    }

    return this.prisma.auditLog.findMany(findArgs);
  }

  async findManyForExport(params: {
    action?: string;
    actorId?: string;
    resourceType?: string;
    from?: string;
    to?: string;
  }) {
    const where: Prisma.AuditLogWhereInput = {};

    if (params.action) {
      where.action = params.action as never;
    }
    if (params.actorId) {
      where.userId = params.actorId;
    }
    if (params.resourceType) {
      where.entityType = params.resourceType;
    }
    if (params.from || params.to) {
      where.createdAt = {};
      if (params.from) where.createdAt.gte = new Date(params.from);
      if (params.to) where.createdAt.lte = new Date(params.to);
    }

    return this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, fullName: true } },
      },
    });
  }
}
