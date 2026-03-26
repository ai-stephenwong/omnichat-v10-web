import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as usersService from '../services/users.service';
import { updateUserSchema, updatePermissionsSchema } from '../validators/users.validator';
import { createAuditLog, getClientIp } from '../utils/audit';

export async function listUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await usersService.listUsers(req.query as Record<string, string>);
    res.json(result);
  } catch (error) { next(error); }
}

export async function getCurrentUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await usersService.getUser(req.user!.id);
    res.json(user);
  } catch (error) { next(error); }
}

export async function getUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const user = await usersService.getUser(req.params.id);
    res.json(user);
  } catch (error) { next(error); }
}

export async function updateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateUserSchema.parse(req.body);
    const user = await usersService.updateUser(req.params.id, req.user!.id, req.user!.role, input);

    await createAuditLog({
      userId: req.user!.id,
      action: 'update',
      entityType: 'user',
      entityId: req.params.id,
      after: input,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    res.json(user);
  } catch (error) { next(error); }
}

export async function deleteUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await usersService.deactivateUser(req.params.id, req.user!.id);

    await createAuditLog({
      userId: req.user!.id,
      action: 'delete',
      entityType: 'user',
      entityId: req.params.id,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    res.status(204).send();
  } catch (error) { next(error); }
}

export async function updatePermissions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updatePermissionsSchema.parse(req.body);
    const user = await usersService.updatePermissions(req.params.id, input);

    await createAuditLog({
      userId: req.user!.id,
      action: 'update',
      entityType: 'user',
      entityId: req.params.id,
      after: { allowed_locales: input.allowed_locales, allowed_page_groups: input.allowed_page_groups },
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    res.json(user);
  } catch (error) { next(error); }
}
