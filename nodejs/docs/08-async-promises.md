# 08. Async Programming & Promises

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2002-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-async%2Fawait%20%7C%20Promise.all%20%7C%20Timeouts-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

A **Promise** is a buzzer you get at a food court. It starts **pending**, then either **resolves** (food is ready) or **rejects** (they ran out of burgers).

- **`Promise.all([p1, p2])`**: Run independent tasks in parallel and wait for **all** of them. If even one fails, the whole thing rejects immediately (great for fetching `items` and `totalCount` together).
- **`Promise.allSettled([p1, p2])`**: Run tasks in parallel and get the outcome of **every** task, even if some fail (great for sending 10 notification emails where 1 failure shouldn't stop the other 9).

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [MDN — `Promise.all()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all)
- [MDN — `Promise.allSettled()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)
- [MDN — `Promise.race()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race)

### Exact Google Search Queries (Mid-Live-Coding)
- `express asyncHandler wrapper typescript`
- `javascript promise timeout helper clearTimeout`
- `Promise.all vs Promise.allSettled when to use`

---

## 3. Clean, Copy-Ready Pattern

```ts
import { NextFunction, Request, RequestHandler, Response } from 'express';

// Catches rejected promises in Express 4 async route handlers
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
```

```ts
// Run independent DB queries in parallel instead of sequentially
const [items, total] = await Promise.all([
  BookingModel.find(query).skip(skip).limit(limit).lean().exec(),
  BookingModel.countDocuments(query).exec(),
]);
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/utils/asyncHandler.ts`](../project/src/utils/asyncHandler.ts): Wraps every async controller method in `routes/*.routes.ts` so unhandled rejections go straight to `errorHandler`.
- [`nodejs/project/src/utils/promiseUtils.ts`](../project/src/utils/promiseUtils.ts): Implements `withTimeout<T>(promise, ms)` using `Promise.race` and `clearTimeout` in `finally` to prevent timer leaks.
- [`nodejs/project/src/repositories/booking.repository.ts`](../project/src/repositories/booking.repository.ts): Uses `Promise.all` in `findPaginated()` to fetch items and total count concurrently.

---

## 5. Live Coding Gotchas

1. **Sequential `await` for independent queries:** Writing `await find()` followed by `await countDocuments()` doubles your latency for no reason. Use `Promise.all`.
2. **Unhandled Promise Rejection in Express 4:** Express 4 does **not** automatically catch errors thrown inside `async` route handlers. Without `asyncHandler`, the request hangs forever.
3. **Forgetting `clearTimeout` in `Promise.race` timeouts:** Leaves dangling timers open in Node.js (which can keep tests or scripts from exiting). Always clear the timer in `finally`.

---

## 6. 10-Minute No-AI Drill

Write a function `fetchAllSafely<T>(tasks: Array<() => Promise<T>>)` using `Promise.allSettled` that returns `{ succeeded: T[]; failed: unknown[] }`.
