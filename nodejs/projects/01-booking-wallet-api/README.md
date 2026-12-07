# Booking & Wallet API (Mini-Project)

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/Mongoose-8.9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-2.1-6E9F18?style=flat-square&logo=vitest&logoColor=white)

A complete, production-style **Booking & Wallet API** that applies all 16 guides in [`nodejs/docs/`](../../docs/01-js-ts-essentials.md).

---

## Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template (only needed if running the live server)
cp .env.example .env

# 3. Type-check (strict mode)
npx tsc --noEmit

# 4. Run all unit & integration tests (uses in-memory MongoDB replica set — no local DB required!)
npm test

# 5. Start development server (requires a local MongoDB replica set)
npm run dev
```

---

## API Endpoints

| Method | Path | Auth | Idempotency | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | No | Health check |
| `POST` | `/api/v1/auth/register` | Public | No | Register user + create wallet |
| `POST` | `/api/v1/auth/login` | Public | No | Login and receive JWT |
| `GET` | `/api/v1/auth/me` | Bearer JWT | No | Get current authenticated user |
| `GET` | `/api/v1/wallets/me` | Bearer JWT | No | Get current user's wallet |
| `POST` | `/api/v1/wallets/deposit` | Bearer JWT | Optional | Deposit funds into wallet |
| `POST` | `/api/v1/bookings` | Bearer JWT | Optional | Book a slot & deduct wallet atomically |
| `GET` | `/api/v1/bookings` | Bearer JWT | No | List current user's bookings (paginated & filtered) |
| `GET` | `/api/v1/bookings/all` | Admin JWT | No | List all bookings (RBAC protected) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Bearer JWT | No | Cancel booking & refund wallet atomically |

---

## 16-Step Build Map

| Step | Topic | Exact Files Added / Updated |
| :--- | :--- | :--- |
| 01 | TypeScript Essentials | [`tsconfig.json`](./tsconfig.json), [`src/types/api.ts`](./src/types/api.ts), [`src/types/express.d.ts`](./src/types/express.d.ts) |
| 02 | Node.js & Express Core | [`src/config/env.ts`](./src/config/env.ts), [`src/app.ts`](./src/app.ts), [`src/server.ts`](./src/server.ts) |
| 03 | REST API Design | [`src/utils/response.ts`](./src/utils/response.ts), [`src/routes/index.ts`](./src/routes/index.ts) |
| 04 | Database Modeling | [`src/models/user.model.ts`](./src/models/user.model.ts), [`src/models/wallet.model.ts`](./src/models/wallet.model.ts), [`src/models/booking.model.ts`](./src/models/booking.model.ts) |
| 05 | MongoDB & Mongoose | [`src/config/database.ts`](./src/config/database.ts), [`src/repositories/user.repository.ts`](./src/repositories/user.repository.ts) |
| 06 | Auth, JWT & RBAC | [`src/utils/password.ts`](./src/utils/password.ts), [`src/utils/jwt.ts`](./src/utils/jwt.ts), [`src/middlewares/auth.middleware.ts`](./src/middlewares/auth.middleware.ts) |
| 07 | Validation & Error Handling | [`src/utils/appError.ts`](./src/utils/appError.ts), [`src/middlewares/validate.middleware.ts`](./src/middlewares/validate.middleware.ts), [`src/middlewares/error.middleware.ts`](./src/middlewares/error.middleware.ts), [`src/validators/`](./src/validators/booking.validator.ts) |
| 08 | Async & Promises | [`src/utils/asyncHandler.ts`](./src/utils/asyncHandler.ts), [`src/utils/promiseUtils.ts`](./src/utils/promiseUtils.ts) |
| 09 | Relations & Business Logic | [`src/services/wallet.service.ts`](./src/services/wallet.service.ts), [`src/services/booking.service.ts`](./src/services/booking.service.ts) |
| 10 | Transactions & Atomic Ops | [`src/services/auth.service.ts`](./src/services/auth.service.ts), [`src/repositories/wallet.repository.ts`](./src/repositories/wallet.repository.ts) |
| 11 | Race Conditions & Concurrency | [`src/models/booking.model.ts`](./src/models/booking.model.ts), [`src/repositories/booking.repository.ts`](./src/repositories/booking.repository.ts) |
| 12 | Idempotency | [`src/models/idempotencyKey.model.ts`](./src/models/idempotencyKey.model.ts), [`src/repositories/idempotency.repository.ts`](./src/repositories/idempotency.repository.ts), [`src/middlewares/idempotency.middleware.ts`](./src/middlewares/idempotency.middleware.ts) |
| 13 | Clean Code & SOLID | [`src/services/booking.service.ts`](./src/services/booking.service.ts), [`src/repositories/wallet.repository.ts`](./src/repositories/wallet.repository.ts) |
| 14 | Layered Architecture | [`src/controllers/`](./src/controllers/booking.controller.ts), [`src/routes/`](./src/routes/booking.routes.ts) |
| 15 | Unit & Integration Testing | [`src/tests/setup.ts`](./src/tests/setup.ts), [`src/tests/unit/`](./src/tests/unit/booking.service.test.ts), [`src/tests/integration/`](./src/tests/integration/concurrency-idempotency.integration.test.ts) |
| 16 | Git Branching & Workflow | See [Guide 16](../../docs/16-git-branch-merge-workflow.md) |
