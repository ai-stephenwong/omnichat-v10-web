export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(statusCode: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details ? { details: this.details } : {}),
      },
    };
  }
}

// ── Common error factories ───────────────────────────────────────────────────

export function badRequest(message: string, details?: Record<string, unknown>): AppError {
  return new AppError(400, 'VALIDATION_ERROR', message, details);
}

export function unauthorized(message = 'Authentication required'): AppError {
  return new AppError(401, 'UNAUTHORIZED', message);
}

export function forbidden(message = 'Access denied', code = 'FORBIDDEN'): AppError {
  return new AppError(403, code, message);
}

export function notFound(resource: string, id?: string): AppError {
  const message = id ? `${resource} with ID ${id} was not found.` : `${resource} not found.`;
  return new AppError(404, 'RESOURCE_NOT_FOUND', message);
}

export function conflict(message: string, code = 'CONFLICT'): AppError {
  return new AppError(409, code, message);
}

export function unprocessable(message: string, code = 'BUSINESS_RULE_VIOLATION'): AppError {
  return new AppError(422, code, message);
}

export function tooManyRequests(message = 'Rate limit exceeded'): AppError {
  return new AppError(429, 'RATE_LIMIT_EXCEEDED', message);
}

export function internal(message = 'An unexpected error occurred'): AppError {
  return new AppError(500, 'INTERNAL_SERVER_ERROR', message);
}
