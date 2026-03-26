import { Response, NextFunction } from 'express';
import fs from 'fs';
import { AuthenticatedRequest } from '../types';
import * as mediaService from '../services/media.service';
import { updateMediaSchema, ALLOWED_MIME_TYPES } from '../validators/media.validator';
import { badRequest } from '../utils/errors';
import { createAuditLog, getClientIp } from '../utils/audit';
import { validateFileMagicBytes } from '../utils/file-validation';

export async function uploadMedia(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const file = req.file;
    if (!file) throw badRequest('File is required');

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw badRequest(`Invalid file type. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`);
    }

    // Validate actual file type via magic bytes (not just client-supplied Content-Type)
    const isValid = await validateFileMagicBytes(file.path, file.mimetype);
    if (!isValid) {
      // Remove the uploaded file since it failed validation
      fs.unlink(file.path, () => {});
      throw badRequest('File content does not match the declared MIME type');
    }

    const altText = req.body.alt_text;
    if (!altText || altText.length < 1 || altText.length > 125) {
      throw badRequest('alt_text is required (1-125 chars)');
    }

    const result = await mediaService.uploadMedia(file as Express.Multer.File & { path: string; filename: string }, altText, req.user!.id);

    await createAuditLog({
      userId: req.user!.id, action: 'upload', entityType: 'media', entityId: result.id,
      after: { filename: file.originalname, mimeType: file.mimetype },
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.status(201).json(result);
  } catch (error) { next(error); }
}

export async function listMedia(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await mediaService.listMedia(req.query as Record<string, string>);
    res.json(result);
  } catch (error) { next(error); }
}

export async function getMedia(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await mediaService.getMedia(req.params.id);
    res.json(result);
  } catch (error) { next(error); }
}

export async function updateMedia(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateMediaSchema.parse(req.body);
    const result = await mediaService.updateMedia(req.params.id, input.alt_text);

    await createAuditLog({
      userId: req.user!.id, action: 'update', entityType: 'media', entityId: req.params.id,
      after: input, ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function deleteMedia(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await mediaService.deleteMedia(req.params.id);

    await createAuditLog({
      userId: req.user!.id, action: 'delete', entityType: 'media', entityId: req.params.id,
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.status(204).send();
  } catch (error) { next(error); }
}
