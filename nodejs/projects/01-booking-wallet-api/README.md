# 01 — Booking & Wallet API

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/Mongoose-8.9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-2.1-6E9F18?style=flat-square&logo=vitest&logoColor=white)

A minimal, readable **Booking & Wallet API** covering all 16 guides in [`nodejs/docs/`](../../docs/01-js-ts-essentials.md) without unnecessary folders or boilerplate.

---

## Quick Start

```bash
npm install
npx tsc --noEmit
npm test
```

---

## Folder Layout (12 Files Total)

```text
src/
├── app.ts                    # Express app + /api/v1 routes + error handler
├── server.ts                 # MongoDB connect + app.listen() + graceful shutdown
├── models.ts                 # User, Wallet, Booking (Partial Unique Index), IdempotencyKey
├── middleware.ts             # AppError, asyncHandler, Auth/RBAC, Zod validate, Idempotency, errorHandler
├── services/
│   ├── auth.service.ts       # registerUser (tx), loginUser, runInTransaction
│   ├── wallet.service.ts     # getWalletByUserId, depositToWallet
│   └── booking.service.ts    # createBooking (tx + atomic debit), listBookings, cancelBooking (tx + refund)
├── routes/
│   ├── auth.routes.ts        # /api/v1/auth/*
│   ├── wallet.routes.ts      # /api/v1/wallets/*
│   └── booking.routes.ts     # /api/v1/bookings/*
└── tests/
    ├── setup.ts              # In-memory MongoMemoryReplSet + syncIndexes()
    └── api.test.ts           # Auth/RBAC, Booking/Cancel, Double-Booking, Double-Spend, Idempotency
```

---

## Endpoints

| Method | Path | Auth | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Health check |
| `POST` | `/api/v1/auth/register` | Public | Creates user + wallet in a transaction |
| `POST` | `/api/v1/auth/login` | Public | Returns JWT |
| `GET` | `/api/v1/auth/me` | JWT | Current user |
| `GET` | `/api/v1/wallets/me` | JWT | Current user's wallet |
| `POST` | `/api/v1/wallets/deposit` | JWT | Supports `Idempotency-Key` |
| `POST` | `/api/v1/bookings` | JWT | Atomic debit + booking in tx; supports `Idempotency-Key` |
| `GET` | `/api/v1/bookings` | JWT | Paginated user bookings |
| `GET` | `/api/v1/bookings/all` | Admin JWT | RBAC protected |
| `PATCH` | `/api/v1/bookings/:id/cancel` | JWT | Atomic cancel + wallet refund in tx |
