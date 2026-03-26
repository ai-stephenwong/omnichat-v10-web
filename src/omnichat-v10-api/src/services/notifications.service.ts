import { getPrisma } from '../config/database';
import { notFound } from '../utils/errors';
import { parseOffsetPagination, buildPaginationMeta, getSkip } from '../utils/pagination';

export async function listNotifications(userId: string, query: { page?: string | number; limit?: string | number }) {
  const prisma = getPrisma();
  const { page, limit } = parseOffsetPagination(query);

  const where = { userId };

  const [items, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip: getSkip(page, limit),
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    data: items.map(n => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.body || '',
      isRead: n.read,
      resourceType: n.entityType,
      resourceId: n.entityId,
      createdAt: n.createdAt.toISOString(),
    })),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function markAsRead(notificationId: string, userId: string) {
  const prisma = getPrisma();
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });
  if (!notification || notification.userId !== userId) {
    throw notFound('Notification', notificationId);
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { read: true },
  });

  return {
    id: updated.id,
    type: updated.type,
    title: updated.title,
    message: updated.body || '',
    isRead: updated.read,
    resourceType: updated.entityType,
    resourceId: updated.entityId,
    createdAt: updated.createdAt.toISOString(),
  };
}

export async function markAllAsRead(userId: string) {
  const prisma = getPrisma();
  await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}

export async function getUnreadCount(userId: string) {
  const prisma = getPrisma();
  const count = await prisma.notification.count({
    where: { userId, read: false },
  });
  return { unread: count };
}

export async function createNotification(params: {
  userId: string;
  type: 'submit' | 'approve' | 'reject' | 'publish' | 'schedule' | 'stale_content' | 'user_created';
  title: string;
  body?: string;
  entityType?: string;
  entityId?: string;
}) {
  const prisma = getPrisma();
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      entityType: params.entityType,
      entityId: params.entityId,
    },
  });
}
