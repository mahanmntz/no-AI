# 03. REST API Design & Implementation

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2002-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-REST%20%7C%20HTTP%20%7C%20Pagination-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

A **REST API** is like a well-organized library catalog. Every shelf has a clear **plural noun** (`/bookings`, `/wallets`), and the **HTTP method** tells the librarian what to do (`GET` = read, `POST` = create, `PATCH` = partial update, `DELETE` = remove). Every response comes back in the **same envelope** (`{ success, data, meta }` or `{ success: false, error }`) so clients never have to guess the shape.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [MDN — HTTP Request Methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)
- [MDN — HTTP Response Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:developer.mozilla.org http status 409 vs 400`
- `rest api pagination response format meta totalPages`
- `rest api naming conventions plural nouns`

---

## 3. Clean, Copy-Ready Pattern

```ts
import { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta
) {
  return res.status(statusCode).json(
    meta ? { success: true, data, meta } : { success: true, data }
  );
}
```

### Status Code Quick Reference
| Code | When to Use |
| :--- | :--- |
| `200` | Read, update, or action succeeded |
| `201` | New resource created (`POST /bookings`) |
| `400` | Invalid input or business rule failure (e.g., insufficient balance) |
| `401` | Missing or invalid auth token |
| `403` | Authenticated, but not allowed (RBAC / not resource owner) |
| `404` | Resource or route does not exist |
| `409` | Conflict (duplicate email, slot already booked, already cancelled) |

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/utils/response.ts`](../project/src/utils/response.ts): Implements `sendSuccess` for consistent JSON envelopes.
- [`nodejs/project/src/routes/index.ts`](../project/src/routes/index.ts): Versions all endpoints under `/api/v1` with plural resource names (`/auth`, `/wallets`, `/bookings`).
- [`nodejs/project/src/validators/booking.validator.ts`](../project/src/validators/booking.validator.ts): Validates `page`, `limit`, `status`, `resourceId`, `sortBy`, and `sortOrder` query params.

---

## 5. Live Coding Gotchas

1. **Returning `200 OK` for everything:** Returning `200` with `{ error: "not found" }` breaks HTTP clients and signals weak REST fundamentals.
2. **Putting verbs in URLs:** Prefer `POST /bookings` over `POST /createBooking`, and `PATCH /bookings/:id/cancel` for state transitions.
3. **Unbounded list endpoints:** Never return `BookingModel.find({})` without `limit` and `skip` pagination — a large table will crash your server's memory.

---

## 6. 10-Minute No-AI Drill

Design the REST routes (method, path, status codes, query params) on paper for a **Wallet Transfer** feature:
1. List a user's transfers with pagination and date sorting.
2. Create a transfer between two wallets.
3. Fetch a single transfer by ID.
