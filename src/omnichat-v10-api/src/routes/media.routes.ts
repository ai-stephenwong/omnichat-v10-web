import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { authenticate, requireAdminOrAbove } from '../middleware/auth';
import { readRateLimiter as readLimiter, mediaUploadRateLimiter as mediaUploadLimiter } from '../middleware/rate-limiter';
import * as mediaController from '../controllers/media.controller';
import { getEnv } from '../config/env';

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const env = getEnv();
    cb(null, env.MEDIA_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

router.post('/', mediaUploadLimiter, authenticate, upload.single('file'), mediaController.uploadMedia);
router.get('/', readLimiter, authenticate, mediaController.listMedia);
router.get('/:id', readLimiter, authenticate, mediaController.getMedia);
router.put('/:id', authenticate, mediaController.updateMedia);
router.delete('/:id', authenticate, requireAdminOrAbove, mediaController.deleteMedia);

export default router;
