# 07. Validation & Error Handling

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2002%2C%2003-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-9%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Zod%20%7C%20AppError%20%7C%20Error%20Middleware-7C3AED?style=flat-square)

---

## The Mental Model

**Zod validation** is airport security at the entrance: malformed payloads (`amount: -50`, invalid ISO dates, missing fields) are rejected with `400 VALIDATION_ERROR` before they ever touch your controllers or database.

**Centralized Error Handling** is a single emergency exit. Instead of scattering `try/catch` and `res.status(400).json(...)` across 20 controllers, services simply `throw new AppError(...)`, and one 4-argument `errorHandler` formats every operational error consistently while hiding raw stack traces on unexpected `500` crashes.

---

## No-AI Survival Kit

### Official Documentation
- [Zod Documentation](https://zod.dev/)
- [Express.js — Error Handling](https://expressjs.com/en/guide/error-handling.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:zod.dev z.coerce.number query params`
- `zod express middleware validate body query params typescript`
- `express 4 argument error handler typescript`
- `typescript custom error class Object.setPrototypeOf`

---

## Core Pattern

```ts
// [Step 07: Validation & Error Handling] Operational error with HTTP status & machine code
export class AppError extends Error {
  public readonly isOperational = true;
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
```

---

## Building the Project — Step 07

We wire `validate.middleware.ts` onto routes (before controllers) and mount `error.middleware.ts` at the very bottom of `app.ts` (Step 02).

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from '../utils/appError';

// [Step 07: Validation & Error Handling] Validate req.body/query/params with Zod
export function validate(schema: AnyZodObject) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      if (parsed.body) req.body = parsed.body;
      if (parsed.query) req.query = parsed.query;
      if (parsed.params) req.params = parsed.params;

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        }));
        return next(
          new AppError('Validation failed', 400, 'VALIDATION_ERROR', details)
        );
      }
      next(err);
    }
  };
}
```

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
// [Step 07: Validation & Error Handling] Centralized 4-arg Express error handler
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction
): Response<ApiErrorResponse> {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
  }

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
```

---

## Live Coding Gotchas

1. **Dropping `_next` from `errorHandler`:** Express checks `fn.length === 4` to detect error middleware. A 3-argument function is silently ignored on errors.
2. **Forgetting `z.coerce.number()` for `req.query`:** Query parameters (`?page=2&limit=10`) always arrive as strings; `z.number()` will reject them.
3. **Leaking internal `err.message` on `500` errors:** Raw database or driver errors can expose table names and connection strings. Return a generic `500` message to clients.

---

## 10-Minute No-AI Drill

Write a Zod schema `transferSchema` for `POST /api/v1/wallets/transfer` requiring `toUserId` (non-empty string), `amount` (positive number `<= 50000`), and optional `note` (trimmed string, max 200 chars).

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
import { z } from 'zod';

export const transferSchema = z.object({
  body: z.object({
    toUserId: z.string().trim().min(1, 'toUserId is required'),
    amount: z
      .number({ invalid_type_error: 'amount must be a number' })
      .positive('amount must be greater than 0')
      .max(50_000, 'amount exceeds transfer limit'),
    note: z.string().trim().max(200).optional(),
  }),
});
```

**Why this works:**
- Wrapping inside `z.object({ body: ... })` plugs directly into our `validate(transferSchema)` middleware.
- `.trim()` strips accidental whitespace before length checks run.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 06. Authentication, JWT & RBAC](./06-auth-jwt-rbac.md) | [↑ Track Index](../README.md) | [08. Async Programming & Promises →](./08-async-promises.md) |
