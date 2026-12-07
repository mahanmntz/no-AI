# 03. REST API Design & Implementation

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2002-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-REST%20%7C%20HTTP%20Status%20%7C%20Pagination-7C3AED?style=flat-square)

---

## The Mental Model

A good REST API works like a **standardized shipping label**: every package has a predictable address (plural resource nouns like `/api/v1/bookings`), a clear verb (HTTP method `GET`/`POST`/`PATCH`/`DELETE`), an accurate delivery code (HTTP status), and the exact same box shape (`{ success, data, meta }` or `{ success: false, error }`). Frontend and mobile clients shouldn't have to write custom parsing logic per endpoint.

---

## No-AI Survival Kit

### Official Documentation
- [MDN — HTTP Request Methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)
- [MDN — HTTP Response Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:developer.mozilla.org http 409 conflict vs 400 bad request`
- `rest api json envelope pagination meta totalPages`
- `rest api url versioning /api/v1 best practices`

---

## Core Pattern

| Status | Meaning | Example in Booking & Wallet API |
| :--- | :--- | :--- |
| `200` | OK | Wallet fetched, deposit applied, booking cancelled |
| `201` | Created | User registered, booking created |
| `400` | Bad Request | Zod validation failed, insufficient balance |
| `401` | Unauthorized | Missing or expired Bearer JWT |
| `403` | Forbidden | Non-admin hitting `/bookings/all`, cancelling someone else's booking |
| `404` | Not Found | Unknown route, booking ID doesn't exist |
| `409` | Conflict | Duplicate email, slot already booked, idempotency key in progress |

---

## Building the Project — Step 03

Plugging into `ApiSuccessResponse<T>` from Step 01 and `createApp()` from Step 02, we add a single `sendSuccess` helper and mount our versioned `/api/v1` router.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/app.ts`](../projects/01-booking-wallet-api/src/app.ts)

```ts
import { Response } from 'express';
import { ApiSuccessResponse, PaginationMeta } from '../types/api';

// [Step 03: REST API Design] Consistent JSON success envelope with optional pagination meta
export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta
): Response<ApiSuccessResponse<T>> {
  const body: ApiSuccessResponse<T> = meta
    ? { success: true, data, meta }
    : { success: true, data };

  return res.status(statusCode).json(body);
}
```

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/app.ts`](../projects/01-booking-wallet-api/src/app.ts)

```ts
import { Router } from 'express';
import { authRouter } from './auth.routes';
import { bookingRouter } from './booking.routes';
import { walletRouter } from './wallet.routes';

// [Step 03: REST API Design] & [Step 14: Layered Architecture] Root /api/v1 router
const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok' } });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/wallets', walletRouter);
apiRouter.use('/bookings', bookingRouter);

export { apiRouter };
```

---

## Live Coding Gotchas

1. **Returning `200 OK` on errors:** Never return `200` with `{ success: false }`. HTTP proxies, SDKs, and monitoring tools rely on real `4xx`/`5xx` status codes.
2. **Unbounded `GET` list endpoints:** Always require/default `page` and `limit` (capped at e.g. `100`) so one query can't dump 500,000 rows into RAM.
3. **Confusing `PUT` and `PATCH`:** `PUT` replaces the entire resource; `PATCH` applies a partial update or state transition (like `PATCH /bookings/:id/cancel`).

---

## 10-Minute No-AI Drill

Write a pure helper `buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta` that safely computes `totalPages` (minimum `1` even when `total === 0`).

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
import { PaginationMeta } from '../types/api';

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const safeLimit = Math.max(1, limit);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  return {
    page: Math.max(1, page),
    limit: safeLimit,
    total: Math.max(0, total),
    totalPages,
  };
}
```

**Why this works:**
- `Math.max(1, limit)` prevents division by zero (`Infinity` / `NaN`).
- `Math.max(1, Math.ceil(total / safeLimit))` ensures an empty collection (`total = 0`) still reports `totalPages: 1` rather than `0`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 02. Node.js & Express.js Core](./02-node-express-core.md) | [↑ Track Index](../README.md) | [04. Database Design & Modeling →](./04-database-modeling.md) |
