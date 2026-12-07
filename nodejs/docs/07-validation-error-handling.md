# 07. Validation & Error Handling

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2002-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-9%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Zod%20%7C%20AppError%20%7C%20Error%20Handler-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

**Validation (Zod)** is the bouncer at the door checking that every guest has a valid ticket (`amount > 0`, `slotStart` is a real ISO date) before they ever reach your controller.

**Centralized Error Handling** is a single customer-service desk at the exit. Instead of writing `try { ... } catch { res.status(400)... }` in 30 different controllers, any service simply throws `new AppError('Insufficient balance', 400, 'INSUFFICIENT_BALANCE')`, and one global `errorHandler` formats it into a clean JSON error response.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Zod Documentation](https://zod.dev/)
- [Express.js — Error Handling](https://expressjs.com/en/guide/error-handling.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:zod.dev coerce number query params`
- `zod express validation middleware typescript`
- `express global error handler 4 arguments typescript`
- `typescript custom error class instanceof fix Object.setPrototypeOf`

---

## 3. Clean, Copy-Ready Pattern

```ts
// 1. Custom operational error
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

// 2. Global Express error handler (MUST have all 4 parameters!)
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
  }
  return res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/utils/appError.ts`](../project/src/utils/appError.ts): Defines `AppError`.
- [`nodejs/project/src/middlewares/validate.middleware.ts`](../project/src/middlewares/validate.middleware.ts): Runs Zod schemas against `{ body, query, params }` and maps `ZodError` to a `400 VALIDATION_ERROR`.
- [`nodejs/project/src/validators/booking.validator.ts`](../project/src/validators/booking.validator.ts): Validates booking creation and coerces pagination query strings (`z.coerce.number()`).
- [`nodejs/project/src/middlewares/error.middleware.ts`](../project/src/middlewares/error.middleware.ts): Central `notFoundHandler` and `errorHandler`.

---

## 5. Live Coding Gotchas

1. **Omitting `_next` from `errorHandler`:** Express identifies error middleware strictly by checking `fn.length === 4`. If you write `(err, req, res)` without `_next`, Express will **never call it**.
2. **Forgetting `z.coerce.number()` for `req.query`:** Query parameters like `?page=1&limit=10` always arrive as **strings** in Express. Use `z.coerce.number()` so Zod converts them cleanly.
3. **Leaking raw stack traces to clients:** Never send `err.message` or `err.stack` for unexpected `500` errors — return a safe generic message and log the details server-side.

---

## 6. 10-Minute No-AI Drill

Write a Zod schema `transferSchema` for `POST /transfers` that validates:
- `toUserId`: non-empty string
- `amount`: positive number `<= 50000`
- `note`: optional trimmed string max 200 chars
And test it against both valid and invalid objects using `schema.safeParse(...)`.
