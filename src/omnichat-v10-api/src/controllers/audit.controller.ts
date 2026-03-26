import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as auditService from '../services/audit.service';

export async function listAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await auditService.listAuditLogs(req.query as Record<string, string>);
    res.json(result);
  } catch (error) { next(error); }
}

export async function exportAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const csv = await auditService.exportAuditLogs(req.query as Record<string, string>);
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="audit-logs-${date}.csv"`);
    res.send(csv);
  } catch (error) { next(error); }
}
