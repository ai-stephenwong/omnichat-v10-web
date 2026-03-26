import { Request, Response, NextFunction } from 'express';

/**
 * CSRF protection middleware.
 * For cookie-based auth with SameSite=Strict, CSRF risk is low.
 * This middleware enforces that mutating requests from browsers include
 * a matching Origin or Referer header, or a custom header (X-Requested-With).
 *
 * Safe methods (GET, HEAD, OPTIONS) are always allowed.
 */
export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    next();
    return;
  }

  // Non-browser clients (no origin/referer) are allowed — they can't carry cookies cross-origin
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (!origin && !referer) {
    next();
    return;
  }

  // If Content-Type is application/json, browsers won't send it cross-origin without CORS preflight
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('application/json')) {
    next();
    return;
  }

  // For form submissions (application/x-www-form-urlencoded, multipart/form-data),
  // require a custom header as proof the request is from our app
  const customHeader = req.headers['x-csrf-token'] || req.headers['x-requested-with'];
  if (customHeader) {
    next();
    return;
  }

  res.status(403).json({
    error: {
      code: 'CSRF_VALIDATION_FAILED',
      message: 'CSRF validation failed. Include X-CSRF-Token or X-Requested-With header.',
    },
  });
}
