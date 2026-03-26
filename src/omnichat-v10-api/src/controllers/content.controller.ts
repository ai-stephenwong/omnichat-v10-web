import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as contentService from '../services/content.service';
import { createPageSchema, updatePageSchema, updateTranslationSchema, addSectionSchema, updateSectionSchema, reorderSectionsSchema, rejectSchema, scheduleSchema, batchOperationSchema } from '../validators/content.validator';
import { createAuditLog, getClientIp } from '../utils/audit';

export async function listPages(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.listPages(req.query as Record<string, string>);
    res.json(result);
  } catch (error) { next(error); }
}

export async function createPage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = createPageSchema.parse(req.body);
    const page = await contentService.createPage(input, req.user!.id);

    await createAuditLog({
      userId: req.user!.id, action: 'create', entityType: 'page', entityId: page.id,
      after: input, ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.status(201).json(page);
  } catch (error) { next(error); }
}

export async function getPage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.getPage(req.params.id);
    res.json(result);
  } catch (error) { next(error); }
}

export async function updatePage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updatePageSchema.parse(req.body);
    const page = await contentService.updatePage(req.params.id, input, req.user!.id);

    await createAuditLog({
      userId: req.user!.id, action: 'update', entityType: 'page', entityId: req.params.id,
      after: input, ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(page);
  } catch (error) { next(error); }
}

export async function deletePage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await contentService.deletePage(req.params.id);

    await createAuditLog({
      userId: req.user!.id, action: 'delete', entityType: 'page', entityId: req.params.id,
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.status(204).send();
  } catch (error) { next(error); }
}

export async function getTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.getTranslation(req.params.id, req.params.locale);
    res.json(result);
  } catch (error) { next(error); }
}

export async function updateTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateTranslationSchema.parse(req.body);
    const result = await contentService.updateTranslation(req.params.id, req.params.locale, input);

    await createAuditLog({
      userId: req.user!.id, action: 'update', entityType: 'translation',
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function addSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = addSectionSchema.parse(req.body);
    const section = await contentService.addSection(req.params.id, req.params.locale, input);

    await createAuditLog({
      userId: req.user!.id, action: 'create', entityType: 'section', entityId: section.id,
      after: input, ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.status(201).json(section);
  } catch (error) { next(error); }
}

export async function updateSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = updateSectionSchema.parse(req.body);
    const section = await contentService.updateSection(req.params.sectionId, input.fields || []);

    await createAuditLog({
      userId: req.user!.id, action: 'update', entityType: 'section', entityId: req.params.sectionId,
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(section);
  } catch (error) { next(error); }
}

export async function deleteSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await contentService.deleteSection(req.params.sectionId);

    await createAuditLog({
      userId: req.user!.id, action: 'delete', entityType: 'section', entityId: req.params.sectionId,
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.status(204).send();
  } catch (error) { next(error); }
}

export async function reorderSections(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = reorderSectionsSchema.parse(req.body);
    await contentService.reorderSections(req.params.id, req.params.locale, input);
    res.json({ message: 'Sections reordered successfully' });
  } catch (error) { next(error); }
}

export async function submitTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.submitTranslation(req.params.id, req.params.locale, req.user!.id);

    await createAuditLog({
      userId: req.user!.id, action: 'submit', entityType: 'translation',
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function approveTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.approveTranslation(req.params.id, req.params.locale, req.user!.id);

    await createAuditLog({
      userId: req.user!.id, action: 'approve', entityType: 'translation',
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function rejectTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = rejectSchema.parse(req.body);
    const result = await contentService.rejectTranslation(req.params.id, req.params.locale, req.user!.id, input.comment);

    await createAuditLog({
      userId: req.user!.id, action: 'reject', entityType: 'translation',
      after: { comment: input.comment },
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function publishTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.publishTranslation(req.params.id, req.params.locale, req.user!.id);

    await createAuditLog({
      userId: req.user!.id, action: 'publish', entityType: 'translation',
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function unpublishTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.unpublishTranslation(req.params.id, req.params.locale);

    await createAuditLog({
      userId: req.user!.id, action: 'unpublish', entityType: 'translation',
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function scheduleTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = scheduleSchema.parse(req.body);
    const result = await contentService.scheduleTranslation(req.params.id, req.params.locale, input);

    await createAuditLog({
      userId: req.user!.id, action: 'schedule', entityType: 'translation',
      after: input, ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function listVersions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.listVersions(req.params.id, req.params.locale);
    res.json(result);
  } catch (error) { next(error); }
}

export async function rollbackTranslation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.rollbackTranslation(req.params.id, req.params.locale, req.params.versionId);

    await createAuditLog({
      userId: req.user!.id, action: 'rollback', entityType: 'translation',
      after: { versionId: req.params.versionId },
      ipAddress: getClientIp(req), userAgent: req.headers['user-agent'] || null,
    });

    res.json(result);
  } catch (error) { next(error); }
}

export async function generatePreviewToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.generatePreviewTokenForTranslation(req.params.id, req.params.locale);
    res.json(result);
  } catch (error) { next(error); }
}

export async function copyFromLocale(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await contentService.copyFromLocale(req.params.id, req.params.locale, req.params.sourceLocale);
    res.json(result);
  } catch (error) { next(error); }
}

export async function batchOperation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = batchOperationSchema.parse(req.body);
    const result = await contentService.batchOperation(input, req.user!.id);
    res.json(result);
  } catch (error) { next(error); }
}
