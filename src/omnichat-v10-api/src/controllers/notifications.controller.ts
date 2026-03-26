import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as notificationsService from '../services/notifications.service';

export async function listNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await notificationsService.listNotifications(req.user!.id, req.query as Record<string, string>);
    res.json(result);
  } catch (error) { next(error); }
}

export async function markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await notificationsService.markAsRead(req.params.id, req.user!.id);
    res.json(result);
  } catch (error) { next(error); }
}

export async function markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await notificationsService.markAllAsRead(req.user!.id);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) { next(error); }
}

export async function getUnreadCount(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await notificationsService.getUnreadCount(req.user!.id);
    res.json(result);
  } catch (error) { next(error); }
}
