import { Router } from 'express';
import { authenticate, requireAdminOrAbove } from '../middleware/auth';
import { readRateLimiter as readLimiter, contentWriteRateLimiter as contentWriteLimiter } from '../middleware/rate-limiter';
import * as contentController from '../controllers/content.controller';

const router = Router();

// Pages
router.get('/pages', readLimiter, authenticate, contentController.listPages);
router.post('/pages', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.createPage);
router.get('/pages/:id', readLimiter, authenticate, contentController.getPage);
router.put('/pages/:id', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.updatePage);
router.delete('/pages/:id', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.deletePage);

// Translations
router.get('/pages/:id/translations/:locale', readLimiter, authenticate, contentController.getTranslation);
router.put('/pages/:id/translations/:locale', contentWriteLimiter, authenticate, contentController.updateTranslation);

// Sections
router.post('/pages/:id/translations/:locale/sections', contentWriteLimiter, authenticate, contentController.addSection);
router.put('/pages/:id/translations/:locale/sections/:sectionId', contentWriteLimiter, authenticate, contentController.updateSection);
router.delete('/pages/:id/translations/:locale/sections/:sectionId', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.deleteSection);
router.put('/pages/:id/translations/:locale/sections/reorder', contentWriteLimiter, authenticate, contentController.reorderSections);

// Workflow
router.post('/pages/:id/translations/:locale/submit', contentWriteLimiter, authenticate, contentController.submitTranslation);
router.post('/pages/:id/translations/:locale/approve', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.approveTranslation);
router.post('/pages/:id/translations/:locale/reject', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.rejectTranslation);
router.post('/pages/:id/translations/:locale/publish', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.publishTranslation);
router.post('/pages/:id/translations/:locale/unpublish', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.unpublishTranslation);
router.post('/pages/:id/translations/:locale/schedule', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.scheduleTranslation);

// Versioning
router.get('/pages/:id/translations/:locale/versions', readLimiter, authenticate, contentController.listVersions);
router.post('/pages/:id/translations/:locale/versions/:versionId/rollback', contentWriteLimiter, authenticate, requireAdminOrAbove, contentController.rollbackTranslation);

// Preview
router.get('/pages/:id/translations/:locale/preview', readLimiter, authenticate, contentController.generatePreviewToken);

// Copy from locale
router.post('/pages/:id/translations/:locale/copy-from/:sourceLocale', contentWriteLimiter, authenticate, contentController.copyFromLocale);

// Batch operations
router.post('/pages/batch', contentWriteLimiter, authenticate, contentController.batchOperation);

export default router;
