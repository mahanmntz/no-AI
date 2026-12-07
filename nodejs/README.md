# Node.js & TypeScript Backend Track

![Track](https://img.shields.io/badge/Track-Node.js%20%2B%20TypeScript-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Guides](https://img.shields.io/badge/Guides-16%20Steps-2563EB?style=for-the-badge)
![Project](https://img.shields.io/badge/Project-Booking%20%26%20Wallet%20API-7C3AED?style=for-the-badge)

A clean, minimal, **no-fluff** Node.js + TypeScript backend track. Learn every core concept step-by-step and see it applied in one small, easy-to-read project.

---

## Start Here: Project & Task Playbook

- **[00. Starting a New Project & Handling New Tasks](./docs/00-project-playbook.md)** — What stays fixed vs. what changes, the 5-minute setup checklist, and how to break down any new backend task step-by-step.

---

## The 16 Guides

| # | Topic | Guide | Project File |
| :--- | :--- | :--- | :--- |
| 01 | JavaScript & TypeScript Essentials | [01-js-ts-essentials.md](./docs/01-js-ts-essentials.md) | [`src/models.ts`](./projects/01-booking-wallet-api/src/models.ts) |
| 02 | Node.js & Express.js Core | [02-node-express-core.md](./docs/02-node-express-core.md) | [`src/app.ts`](./projects/01-booking-wallet-api/src/app.ts), [`src/server.ts`](./projects/01-booking-wallet-api/src/server.ts) |
| 03 | REST API Design & Implementation | [03-rest-api-design.md](./docs/03-rest-api-design.md) | [`src/app.ts`](./projects/01-booking-wallet-api/src/app.ts), [`src/routes/booking.routes.ts`](./projects/01-booking-wallet-api/src/routes/booking.routes.ts) |
| 04 | Database Design & Modeling | [04-database-modeling.md](./docs/04-database-modeling.md) | [`src/models.ts`](./projects/01-booking-wallet-api/src/models.ts) |
| 05 | MongoDB & Mongoose | [05-mongodb-mongoose.md](./docs/05-mongodb-mongoose.md) | [`src/models.ts`](./projects/01-booking-wallet-api/src/models.ts), [`src/server.ts`](./projects/01-booking-wallet-api/src/server.ts) |
| 06 | Authentication, JWT & RBAC | [06-auth-jwt-rbac.md](./docs/06-auth-jwt-rbac.md) | [`src/middleware.ts`](./projects/01-booking-wallet-api/src/middleware.ts), [`src/services/auth.service.ts`](./projects/01-booking-wallet-api/src/services/auth.service.ts) |
| 07 | Validation & Error Handling | [07-validation-error-handling.md](./docs/07-validation-error-handling.md) | [`src/middleware.ts`](./projects/01-booking-wallet-api/src/middleware.ts) |
| 08 | Async Programming & Promises | [08-async-promises.md](./docs/08-async-promises.md) | [`src/middleware.ts`](./projects/01-booking-wallet-api/src/middleware.ts), [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts) |
| 09 | Entity Relations & Business Logic | [09-relations-business-logic.md](./docs/09-relations-business-logic.md) | [`src/services/wallet.service.ts`](./projects/01-booking-wallet-api/src/services/wallet.service.ts), [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts) |
| 10 | Database Transactions & Atomic Ops | [10-transactions-atomic-ops.md](./docs/10-transactions-atomic-ops.md) | [`src/services/auth.service.ts`](./projects/01-booking-wallet-api/src/services/auth.service.ts), [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts) |
| 11 | Race Conditions & Concurrency | [11-race-conditions-concurrency.md](./docs/11-race-conditions-concurrency.md) | [`src/models.ts`](./projects/01-booking-wallet-api/src/models.ts), [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts) |
| 12 | Idempotency | [12-idempotency.md](./docs/12-idempotency.md) | [`src/middleware.ts`](./projects/01-booking-wallet-api/src/middleware.ts) |
| 13 | Clean Code & SOLID Principles | [13-clean-code-solid.md](./docs/13-clean-code-solid.md) | [`src/services/booking.service.ts`](./projects/01-booking-wallet-api/src/services/booking.service.ts) |
| 14 | Layered Architecture & Structure | [14-layered-architecture.md](./docs/14-layered-architecture.md) | [`src/routes/booking.routes.ts`](./projects/01-booking-wallet-api/src/routes/booking.routes.ts) |
| 15 | Unit & Integration Testing | [15-unit-integration-testing.md](./docs/15-unit-integration-testing.md) | [`src/tests/setup.ts`](./projects/01-booking-wallet-api/src/tests/setup.ts), [`src/tests/api.test.ts`](./projects/01-booking-wallet-api/src/tests/api.test.ts) |
| 16 | Git Branching & Merge Workflow | [16-git-branch-merge-workflow.md](./docs/16-git-branch-merge-workflow.md) | Repository workflow & PR checklist |

---

## Project 01: Booking & Wallet API

Intentionally small and easy to read — only **12 files** under [`nodejs/projects/01-booking-wallet-api/src/`](./projects/01-booking-wallet-api/README.md):

```text
src/
├── app.ts            # Express app + routes + error handler
├── server.ts         # DB connect + app.listen()
├── models.ts         # User, Wallet, Booking (Partial Unique Index), IdempotencyKey
├── middleware.ts     # AppError, asyncHandler, requireAuth, requireRole, validate, idempotency, errorHandler
├── services/         # auth.service.ts, wallet.service.ts, booking.service.ts
├── routes/           # auth.routes.ts, wallet.routes.ts, booking.routes.ts
└── tests/            # setup.ts, api.test.ts
```
