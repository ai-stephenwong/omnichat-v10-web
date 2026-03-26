import { Router } from 'express';
import { publicRateLimiter as publicLimiter } from '../middleware/rate-limiter';
import * as publicController from '../controllers/public.controller';

const router = Router();

router.get('/pages/:locale/:slug', publicLimiter, publicController.getPublicPage);
router.get('/pages/:locale', publicLimiter, publicController.listPublicPages);
router.get('/navigation/:locale', publicLimiter, publicController.getPublicNavigation);
router.get('/preview/:token', publicLimiter, publicController.getPreviewContent);
router.post('/book-demo', publicLimiter, publicController.submitBookDemo);
router.post('/subscribe', publicLimiter, publicController.submitSubscribe);
router.post('/contact', publicLimiter, publicController.submitContact);
router.get('/case-studies/:locale', publicLimiter, publicController.listPublicCaseStudies);
router.get('/case-studies/:locale/:slug', publicLimiter, publicController.getPublicCaseStudy);
router.get('/sitemap/:locale.xml', publicLimiter, publicController.getPublicSitemap);
router.get('/redirects', publicLimiter, publicController.getPublicRedirects);

export default router;
