# Node.js & TypeScript Backend Track

![Track](https://img.shields.io/badge/Track-Node.js%20%2B%20TypeScript-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Guides](https://img.shields.io/badge/Guides-16%20Steps-2563EB?style=for-the-badge)
![Project](https://img.shields.io/badge/Project-Booking%20%26%20Wallet%20API-7C3AED?style=for-the-badge)
![Tests](https://img.shields.io/badge/Tests-Unit%20%2B%20Integration-10B981?style=for-the-badge)

Welcome to the **Node.js & TypeScript** track of `no-ai`. This track takes you from core TypeScript types all the way to MongoDB transactions, race-condition defense, idempotency keys, clean layered architecture, and automated testing.

---

## Master Index of All 16 Guides

| # | Topic | Difficulty | Guide | Key Project Files |
| :--- | :--- | :--- | :--- | :--- |
| 01 | JavaScript & TypeScript Essentials | Beginner | [01-js-ts-essentials.md](./docs/01-js-ts-essentials.md) | [`tsconfig.json`](./projects/01-booking-wallet-api/tsconfig.json), [`src/types/api.ts`](./projects/01-booking-wallet-api/src/types/api.ts) |
| 02 | Node.js & Express.js Core | Beginner | [02-node-express-core.md](./docs/02-node-express-core.md) | [`src/app.ts`](./projects/01-booking-wallet-api/src/app.ts), [`src/server.ts`](./projects/01-booking-wallet-api/src/server.ts) |
| 03 | REST API Design & Implementation | Beginner | [03-rest-api-design.md](./docs/03-rest-api-design.md) | [`src/utils/response.ts`](./projects/01-booking-wallet-api/src/utils/response.ts), [`src/routes/index.ts`](./projects/01-booking-wallet-api/src/routes/index.ts) |
| 04 | Database Design & Modeling | Intermediate | [04-database-modeling.md](./docs/04-database-modeling.md) | [`src/models/user.model.ts`](./projects/01-booking-wallet-api/src/models/user.model.ts), [`src/models/wallet.model.ts`](./projects/01-booking-wallet-api/src/models/wallet.model.ts), [`src/models/booking.model.ts`](./projects/01-booking-wallet-api/src/models/booking.model.ts) |
| 05 | MongoDB & Mongoose | Intermediate | [05-mongodb-mongoose.md](./docs/05-mongodb-mongoose.md) | [`src/config/database.ts`](./projects/01-booking-wallet-api/src/config/database.ts), [`src/repositories/booking.repository.ts`](./projects/01-booking-wallet-api/src/repositories/booking.repository.ts) |
| 06 | Authentication, JWT & RBAC | Intermediate | [06-auth-jwt-rbac.md](./docs/06-auth-jwt-rbac.md) | [`src/utils/password.ts`](./projects/01-booking-wallet-api/src/utils/password.ts), [`src/utils/jwt.ts`](./projects/01-booking-wallet-api/src/utils/jwt.ts), [`src/middlewares/auth.middleware.ts`](./projects/01-booking-wallet-api/src/middlewares/auth.middleware.ts) |
| 07 | Validation & Error Handling | Intermediate | [07-validation-error-handling.md](./docs/07-validation-error-handling.md) | [`src/utils/appError.ts`](./projects/01-booking-wallet-api/src/utils/appError.ts), [`src/middlewares/validate.middleware.ts`](./projects/01-booking-wallet-api/src/middlewares/validate.middleware.ts), [`src/middlewares/error.middleware.ts`](./projects/01-booking-wallet-api/src/middlewares/error.middleware.ts) |
| 08 | Async Programming & Promises | Intermediate | [08-async-promises.md](./docs/08-async-promises.md) | [`src/utils/asyncHandler.ts`](./projects/01-booking-wallet-api/src/utils/asyncHandler.ts), [`src/utils/promiseUtils.ts`](./projects/01-booking-wallet-api/src/utils/promiseUtils.ts) |
| 09 | Entity Relations & Business Logic | Intermediate | [09-relations-business-logic.md](./docs/09-relations-business-logic.md) | [`src/services/wallet.service.ts`](./projects/01-booking-wallet-api/src/services/wallet.service.ts), [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts) |
| 10 | Database Transactions & Atomic Ops | Advanced | [10-transactions-atomic-ops.md](./docs/10-transactions-atomic-ops.md) | [`src/services/auth.service.ts`](./projects/01-booking-wallet-api/src/services/auth.service.ts), [`src/repositories/wallet.repository.ts`](./projects/01-booking-wallet-api/src/repositories/wallet.repository.ts) |
| 11 | Race Conditions & Concurrency | Advanced | [11-race-conditions-concurrency.md](./docs/11-race-conditions-concurrency.md) | [`src/models/booking.model.ts`](./projects/01-booking-wallet-api/src/models/booking.model.ts), [`src/repositories/booking.repository.ts`](./projects/01-booking-wallet-api/src/repositories/booking.repository.ts) |
| 12 | Idempotency | Advanced | [12-idempotency.md](./docs/12-idempotency.md) | [`src/models/idempotencyKey.model.ts`](./projects/01-booking-wallet-api/src/models/idempotencyKey.model.ts), [`src/middlewares/idempotency.middleware.ts`](./projects/01-booking-wallet-api/src/middlewares/idempotency.middleware.ts) |
| 13 | Clean Code & SOLID Principles | Intermediate | [13-clean-code-solid.md](./docs/13-clean-code-solid.md) | [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts), [`src/repositories/wallet.repository.ts`](./projects/01-booking-wallet-api/src/repositories/wallet.repository.ts) |
| 14 | Layered Architecture & Structure | Intermediate | [14-layered-architecture.md](./docs/14-layered-architecture.md) | [`src/routes/booking.routes.ts`](./projects/01-booking-wallet-api/src/routes/booking.routes.ts), [`src/controllers/booking.controller.ts`](./projects/01-booking-wallet-api/src/controllers/booking.controller.ts) |
| 15 | Unit & Integration Testing | Intermediate | [15-unit-integration-testing.md](./docs/15-unit-integration-testing.md) | [`src/tests/setup.ts`](./projects/01-booking-wallet-api/src/tests/setup.ts), [`src/tests/integration/concurrency-idempotency.integration.test.ts`](./projects/01-booking-wallet-api/src/tests/integration/concurrency-idempotency.integration.test.ts) |
| 16 | Git Branching & Merge Workflow | Beginner | [16-git-branch-merge-workflow.md](./docs/16-git-branch-merge-workflow.md) | Repository-wide workflow & PR checklist |

---

## Mini-Project: Booking & Wallet API

All 16 guides connect to one real, runnable API in [`nodejs/projects/01-booking-wallet-api/`](./projects/01-booking-wallet-api/README.md).

```text
Request
  -> Route          (src/routes/*.routes.ts)
  -> Middleware     (auth, idempotency, zod validation)
  -> Controller     (src/controllers/*.controller.ts — HTTP only, thin)
  -> Service        (src/services/*.service.ts — business rules & transactions)
  -> Repository     (src/repositories/*.repository.ts — Mongoose queries)
  -> Model          (src/models/*.model.ts — schemas & indexes)
```

---

## 60-Second Live Coding Cheat Sheet

- **HTTP Status Codes:** `200` OK, `201` Created, `400` Bad Request / Validation, `401` Unauthenticated, `403` Forbidden (RBAC), `404` Not Found, `409` Conflict (duplicate email / double booking / idempotency in-progress), `500` Internal Error.
- **Prevent Double-Spend:** Never read balance in JS and subtract in JS. Use atomic conditional update:
  `WalletModel.findOneAndUpdate({ userId, balance: { $gte: amount } }, { $inc: { balance: -amount } }, { new: true })`.
- **Prevent Double-Booking:** Add a **Partial Unique Index** on `{ resourceId: 1, slotStart: 1 }` where `{ status: 'confirmed' }`, and map MongoDB error code `11000` to HTTP `409`.
- **Safe Retries:** Accept an `Idempotency-Key` header, store `(key, userId)` with a unique index, and replay the saved response on retry.
- **Express Async Errors:** Always wrap async route handlers with `asyncHandler` so rejected promises reach your 4-argument `errorHandler(err, req, res, next)`.
