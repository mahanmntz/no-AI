# 14. Layered Architecture & Project Structure

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2013-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Architecture%20%7C%20Layers%20%7C%20Express%20Structure-7C3AED?style=flat-square)

---

## The Mental Model

Think of a **one-way factory conveyor belt**:

```text
Route -> Middleware -> Controller -> Service -> Repository -> Model
```

Every station has one job and **only imports from the station to its right**. Routes wire middleware; Controllers translate HTTP; Services own business rules and transactions; Repositories own Mongoose queries; Models own schemas and indexes. Because imports never point backward, you never get circular-dependency spaghetti.

---

## No-AI Survival Kit

### Official Documentation
- [Node.js Best Practices — Project Architecture](https://github.com/goldbergyoni/nodebestpractices#-1-project-architecture-practices)
- [Express.js — Production Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `express typescript layered architecture route controller service repository`
- `avoid circular dependencies nodejs layered architecture`

---

## Core Pattern

```text
nodejs/projects/01-booking-wallet-api/src/
├── app.ts            # Express app wiring (no .listen())
├── server.ts         # DB boot + .listen() + graceful shutdown
├── config/           # env.ts, database.ts
├── types/            # api.ts, express.d.ts
├── utils/            # appError, asyncHandler, jwt, password, response, promiseUtils
├── models/           # Mongoose schemas & indexes
├── repositories/     # Data access only (lean queries, atomic ops)
├── services/         # Business logic & transactions (zero Express imports)
├── validators/       # Zod request schemas
├── middlewares/      # auth, idempotency, validate, error
├── controllers/      # Thin HTTP adapters
└── routes/           # Express routers composing middleware + controllers
```

---

## Building the Project — Step 14

Here is how `booking.routes.ts` wires every layer together cleanly for `/api/v1/bookings`:

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/routes/booking.routes.ts`](../projects/01-booking-wallet-api/src/routes/booking.routes.ts)

```ts
// [Step 14: Layered Architecture] Route -> Middleware -> Controller wiring for /api/v1/bookings
const bookingRouter = Router();

const bookingService = new BookingService(
  new BookingRepository(),
  new WalletRepository()
);
const bookingController = new BookingController(bookingService);

bookingRouter.use(requireAuth);
bookingRouter.post(
  '/',
  idempotencyMiddleware,
  validate(createBookingSchema),
  asyncHandler(bookingController.create)
);
bookingRouter.get(
  '/',
  validate(listBookingsSchema),
  asyncHandler(bookingController.listMine)
);
bookingRouter.get(
  '/all',
  requireRole('admin'),
  validate(listBookingsSchema),
  asyncHandler(bookingController.listAll)
);
bookingRouter.patch('/:id/cancel', asyncHandler(bookingController.cancel));

export { bookingRouter };
```

---

## Live Coding Gotchas

1. **Importing a Service inside a Repository:** Breaks one-way dependency flow and creates circular imports.
2. **Throwing HTTP status codes from Repositories:** Repositories should return `null` or plain records; Services decide whether `null` means `404` or `400`.
3. **Putting `idempotencyMiddleware` *before* `requireAuth`:** Idempotency keys are scoped by `req.user.userId`, so `requireAuth` must run first!

---

## 10-Minute No-AI Drill

Write the exact middleware chain order for a new admin-only `POST /api/v1/wallets/:userId/refund` endpoint that requires authentication, admin role, idempotency, Zod validation (`refundSchema`), and async error wrapping.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
walletRouter.post(
  '/:userId/refund',
  requireAuth,
  requireRole('admin'),
  idempotencyMiddleware,
  validate(refundSchema),
  asyncHandler(walletController.refund)
);
```

**Why this works:**
- `requireAuth` attaches `req.user` first.
- `requireRole('admin')` rejects non-admins (`403`) before touching the idempotency store.
- `idempotencyMiddleware` replays cached responses before running validation/controller logic again.
- `validate(refundSchema)` sanitizes `req.body` and `req.params` before `asyncHandler(walletController.refund)`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 13. Clean Code & SOLID Principles](./13-clean-code-solid.md) | [↑ Track Index](../README.md) | [15. Unit & Integration Testing →](./15-unit-integration-testing.md) |
