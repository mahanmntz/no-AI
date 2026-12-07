# 08. Async Programming & Promises

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2002%2C%2007-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-async%2Fawait%20%7C%20Promise.all%20%7C%20Timeouts-7C3AED?style=flat-square)

---

## The Mental Model

A **Promise** is a receipt for work happening in the background. When you have two *independent* I/O calls (fetching paginated bookings AND counting total documents), awaiting them one after another is like standing in line for coffee, sitting down, drinking it, and *then* standing in line again for a sandwich.

- **`Promise.all([a, b])`**: Run in parallel, fail fast if *any* rejects (ideal for queries that both must succeed).
- **`Promise.allSettled([a, b])`**: Run in parallel, collect every result even if some fail (ideal for batch webhooks/emails).
- **`Promise.race([work, timeout])`**: Enforce a hard deadline on slow external calls.

---

## No-AI Survival Kit

### Official Documentation
- [MDN — `Promise.all()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN — `Promise.allSettled()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [MDN — `Promise.race()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race)

### Exact Google Search Queries (Mid-Live-Coding)
- `express 4 asyncHandler typescript`
- `javascript promise withTimeout clearTimeout finally`
- `Promise.all vs Promise.allSettled real world example`

---

## Core Pattern

```ts
// Parallel independent DB queries — cuts latency in half
const [items, total] = await Promise.all([
  BookingModel.find(query).sort({ [sortBy]: sortDir }).skip(skip).limit(limit).lean().exec(),
  BookingModel.countDocuments(query).exec(),
]);
```

---

## Building the Project — Step 08

Express 4 does not catch rejected promises from `async` route handlers automatically. We add `asyncHandler.ts` so every controller error reaches `errorHandler` (Step 07), plus `promiseUtils.ts` for deadline-bounded async calls.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
import { NextFunction, Request, RequestHandler, Response } from 'express';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

// [Step 08: Async & Promises] Forward rejected async route errors to Express errorHandler
export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
```

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
import { AppError } from './appError';

// [Step 08: Async & Promises] Race a promise against a deadline and clean up the timer
export async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  timeoutMessage = 'Operation timed out'
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new AppError(timeoutMessage, 504, 'REQUEST_TIMEOUT'));
    }, ms);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
```

---

## Live Coding Gotchas

1. **Forgetting `asyncHandler` in Express 4:** An unhandled rejection inside an `async` controller hangs the HTTP request until the client times out.
2. **Leaking `setTimeout` in `Promise.race`:** If the real promise finishes in 10ms, a 30s timeout timer stays alive in the Event Loop unless cleared in `finally`.
3. **Using `Array.prototype.forEach(async ...)`:** `forEach` ignores returned Promises and does not `await` them. Use `Promise.all(items.map(...))` or `for...of`.

---

## 10-Minute No-AI Drill

Write a generic function `runBatch<T>(tasks: Array<() => Promise<T>>): Promise<{ succeeded: T[]; failed: unknown[] }>` using `Promise.allSettled`.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
export async function runBatch<T>(
  tasks: Array<() => Promise<T>>
): Promise<{ succeeded: T[]; failed: unknown[] }> {
  const results = await Promise.allSettled(tasks.map((task) => task()));

  const succeeded: T[] = [];
  const failed: unknown[] = [];

  for (const res of results) {
    if (res.status === 'fulfilled') {
      succeeded.push(res.value);
    } else {
      failed.push(res.reason);
    }
  }

  return { succeeded, failed };
}
```

**Why this works:**
- `Promise.allSettled` never short-circuits, so one failing task does not discard the successful results.
- Checking `res.status === 'fulfilled'` narrows the union to `res.value` vs `res.reason`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 07. Validation & Error Handling](./07-validation-error-handling.md) | [↑ Track Index](../README.md) | [09. Entity Relations & Business Logic →](./09-relations-business-logic.md) |
