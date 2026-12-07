# 14. Layered Architecture & Project Structure

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2013-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-7%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Architecture%20%7C%20Layers%20%7C%20Separation%20of%20Concerns-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

Think of a layered architecture like a well-run restaurant:
- **Route (`routes/`)**: The menu — maps URLs to handlers.
- **Middleware (`middlewares/`)**: Security & host — checks your wristband (JWT), idempotency key, and validates your order (Zod).
- **Controller (`controllers/`)**: The waiter — takes HTTP input and hands back HTTP JSON.
- **Service (`services/`)**: The chef — applies business rules and coordinates transactions.
- **Repository (`repositories/`)**: The pantry manager — fetches and saves raw ingredients in MongoDB.
- **Model (`models/`)**: The storage containers — defines schemas and indexes.

Data flows **strictly downward** (`Route -> Middleware -> Controller -> Service -> Repository -> Model`), never skipping layers or importing upward.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Express.js — Application Structure Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Node.js Best Practices — Project Architecture](https://github.com/goldbergyoni/nodebestpractices#-1-project-architecture-practices)

### Exact Google Search Queries (Mid-Live-Coding)
- `nodejs express layered architecture controller service repository`
- `separation of concerns express typescript folder structure`

---

## 3. Clean, Copy-Ready Pattern

```text
src/
├── app.ts            # Express app wiring
├── server.ts         # DB connection + HTTP listener
├── config/           # Environment & database setup
├── types/            # Shared TypeScript interfaces & Express augmentation
├── utils/            # Pure helpers (AppError, asyncHandler, jwt, password)
├── models/           # Mongoose schemas & indexes
├── repositories/     # Data access layer (Mongoose queries only)
├── services/         # Business logic & transactions (no Express imports)
├── controllers/      # Thin HTTP adapters
├── validators/       # Zod request schemas
├── middlewares/      # Auth, RBAC, Idempotency, Validation, Error handling
└── routes/           # Express routers wiring everything together
```

---

## 4. How It Connects to the Mini-Project

Trace a single request (`POST /api/v1/bookings`) through the real files:
1. [`nodejs/project/src/routes/booking.routes.ts`](../project/src/routes/booking.routes.ts) — wires `requireAuth`, `idempotencyMiddleware`, `validate(createBookingSchema)`, and `asyncHandler(bookingController.create)`.
2. [`nodejs/project/src/controllers/booking.controller.ts`](../project/src/controllers/booking.controller.ts) — calls `bookingService.createBooking(...)` and `sendSuccess(res, booking, 201)`.
3. [`nodejs/project/src/services/booking.service.ts`](../project/src/services/booking.service.ts) — runs the transaction across `walletRepo` and `bookingRepo`.
4. [`nodejs/project/src/repositories/booking.repository.ts`](../project/src/repositories/booking.repository.ts) — inserts into [`nodejs/project/src/models/booking.model.ts`](../project/src/models/booking.model.ts).

---

## 5. Live Coding Gotchas

1. **Circular imports:** Never let a Repository import a Service, or a Service import a Controller. Dependencies must point in **one direction**.
2. **Skipping the Repository layer:** Importing `BookingModel` directly inside `BookingService` tightly couples your business logic to Mongoose and makes unit testing painful.
3. **Mixing HTTP status codes inside Repositories:** Repositories should return `null` or records, not throw HTTP `404` errors — let Services decide what `null` means for a given use case.

---

## 6. 10-Minute No-AI Drill

Draw the exact 6-layer diagram from memory on a blank sheet of paper and list which file in `nodejs/project/src/` belongs to each layer for `PATCH /api/v1/bookings/:id/cancel`.
