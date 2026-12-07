import { NextFunction, Request, Response } from 'express';
import { IdempotencyRepository } from '../repositories/idempotency.repository';
import { AppError } from '../utils/appError';

const idempotencyRepo = new IdempotencyRepository();

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

// [Step 12: Idempotency] Replay cached response on duplicate Idempotency-Key
export function idempotencyMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const key = req.header('Idempotency-Key')?.trim();
  if (!key) {
    return next();
  }

  const userId = req.user?.userId;
  if (!userId) {
    return next(new AppError('Authentication required for idempotency', 401, 'UNAUTHORIZED'));
  }

  void (async () => {
    try {
      const existing = await idempotencyRepo.findByKeyAndUser(key, userId);
      if (existing) {
        if (existing.status === 'completed') {
          res.setHeader('Idempotent-Replayed', 'true');
          res.status(existing.statusCode ?? 200).json(existing.responseBody);
          return;
        }
        return next(
          new AppError(
            'A request with this Idempotency-Key is already in progress',
            409,
            'IDEMPOTENCY_CONFLICT'
          )
        );
      }

      try {
        await idempotencyRepo.createInProgress({
          key,
          userId,
          method: req.method,
          path: req.originalUrl,
        });
      } catch (err) {
        if (isDuplicateKeyError(err)) {
          return next(
            new AppError(
              'A request with this Idempotency-Key is already in progress',
              409,
              'IDEMPOTENCY_CONFLICT'
            )
          );
        }
        throw err;
      }

      // Intercept res.json so we persist the final response for future retries
      const originalJson = res.json.bind(res);
      res.json = ((body: unknown) => {
        if (res.statusCode >= 500) {
          void idempotencyRepo.deleteByKeyAndUser(key, userId);
        } else {
          void idempotencyRepo.markCompleted(key, userId, res.statusCode, body);
        }
        return originalJson(body);
      }) as Response['json'];

      next();
    } catch (err) {
      next(err);
    }
  })();
}
