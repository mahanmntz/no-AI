import { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AnyZodObject, ZodError } from 'zod';
import { IdempotencyKeyModel, UserRole } from './models';

// [Step 01: JS & TS Essentials] Attach typed req.user to Express Request
export interface AuthUser {
  userId: string;
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

// [Step 07: Validation & Error Handling] Clean operational error class
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 500,
    public readonly code = 'INTERNAL_ERROR',
    public readonly details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// [Step 08: Async & Promises] Forward rejected async route errors to Express errorHandler
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// [Step 06: Auth & RBAC] Verify Bearer JWT and attach req.user
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Missing Authorization header', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = jwt.verify(header.slice(7).trim(), JWT_SECRET) as AuthUser;
    req.user = { userId: decoded.userId, email: decoded.email, role: decoded.role };
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

// [Step 06: Auth & RBAC] Role-based access guard
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }
    next();
  };
}

// [Step 07: Validation & Error Handling] Validate req.body / req.query with Zod
export function validate(schema: AnyZodObject): RequestHandler {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse({ body: req.body, query: req.query, params: req.params });
      if (parsed.body) req.body = parsed.body;
      if (parsed.query) req.query = parsed.query;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
        return next(new AppError('Validation failed', 400, 'VALIDATION_ERROR', details));
      }
      next(err);
    }
  };
}

// [Step 12: Idempotency] Replay cached response when client retries with same Idempotency-Key
export const idempotencyMiddleware: RequestHandler = (req, res, next) => {
  const key = req.header('Idempotency-Key')?.trim();
  if (!key) return next();

  const userId = req.user?.userId;
  if (!userId) return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));

  void (async () => {
    try {
      const existing = await IdempotencyKeyModel.findOne({ key, userId }).lean();
      if (existing) {
        if (existing.status === 'completed') {
          res.setHeader('Idempotent-Replayed', 'true');
          res.status(existing.statusCode ?? 200).json(existing.responseBody);
          return;
        }
        return next(new AppError('Request already in progress', 409, 'IDEMPOTENCY_CONFLICT'));
      }

      try {
        await IdempotencyKeyModel.create({
          key,
          userId,
          status: 'in_progress',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });
      } catch (err: unknown) {
        if ((err as { code?: number })?.code === 11000) {
          return next(new AppError('Request already in progress', 409, 'IDEMPOTENCY_CONFLICT'));
        }
        throw err;
      }

      const originalJson = res.json.bind(res);
      res.json = ((body: unknown) => {
        const persist =
          res.statusCode >= 500
            ? IdempotencyKeyModel.deleteOne({ key, userId })
            : IdempotencyKeyModel.updateOne(
                { key, userId },
                { $set: { status: 'completed', statusCode: res.statusCode, responseBody: body } }
              );
        void persist.finally(() => {
          originalJson(body);
        });
        return res;
      }) as Response['json'];

      next();
    } catch (err) {
      next(err);
    }
  })();
};

// [Step 07: Validation & Error Handling] 404 + Centralized 4-arg Express error handler
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
}
