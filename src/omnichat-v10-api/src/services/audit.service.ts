import { getPrisma } from '../config/database';
import { parseCursorPagination } from '../utils/pagination';
import { Prisma } from '@prisma/client';
import { stringify } from 'csv-stringify/sync';

export async function listAuditLogs(query: {
  cursor?: string;
  limit?: string | number;
  action?: string;
  actor_id?: string;
  resource_type?: string;
  resource_id?: string;
  from?: string;
  to?: string;
}) {
  const prisma = getPrisma();
  const { cursor, limit } = parseCursorPagination(query);

  const where: Prisma.AuditLogWhereInput = {};
  if (query.action) where.action = query.action as Prisma.EnumAuditActionFilter;
  if (query.actor_id) where.userId = query.actor_id;
  if (query.resource_type) where.entityType = query.resource_type;
  if (query.resource_id) where.entityId = query.resource_id;
  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) (where.createdAt as Prisma.DateTimeFilter).gte = new Date(query.from);
    if (query.to) (where.createdAt as Prisma.DateTimeFilter).lte = new Date(query.to);
  }

  const items = await prisma.auditLog.findMany({
    where,
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, fullName: true } },
    },
  });

  const hasMore = items.length > limit;
  const data = hasMore ? items.slice(0, limit) : items;
  const nextCursor = hasMore && data.length > 0 ? data[data.length - 1].id : null;

  return {
    data: data.map(log => ({
      id: log.id,
      action: log.action,
      actorId: log.userId,
      actorName: log.user?.fullName || null,
      resourceType: log.entityType,
      resourceId: log.entityId,
      before: log.before,
      after: log.after,
      metadata: null,
      ip: log.ipAddress,
      requestId: null,
      timestamp: log.createdAt.toISOString(),
    })),
    meta: {
      limit,
      hasMore,
      nextCursor,
    },
  };
}

export async function exportAuditLogs(query: {
  action?: string;
  actor_id?: string;
  resource_type?: string;
  from?: string;
  to?: string;
}): Promise<string> {
  const prisma = getPrisma();

  const where: Prisma.AuditLogWhereInput = {};
  if (query.action) where.action = query.action as Prisma.EnumAuditActionFilter;
  if (query.actor_id) where.userId = query.actor_id;
  if (query.resource_type) where.entityType = query.resource_type;
  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) (where.createdAt as Prisma.DateTimeFilter).gte = new Date(query.from);
    if (query.to) (where.createdAt as Prisma.DateTimeFilter).lte = new Date(query.to);
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 10000,
    include: {
      user: { select: { fullName: true, email: true } },
    },
  });

  const rows = logs.map(log => ({
    id: log.id,
    action: log.action,
    actor_email: log.user?.email || '',
    actor_name: log.user?.fullName || '',
    entity_type: log.entityType,
    entity_id: log.entityId || '',
    ip_address: log.ipAddress || '',
    timestamp: log.createdAt.toISOString(),
  }));

  return stringify(rows, { header: true });
}
