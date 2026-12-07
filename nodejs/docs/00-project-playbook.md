# 00. Starting a New Project & Handling New Tasks (Playbook)

![Difficulty](https://img.shields.io/badge/Difficulty-Essential-10B981?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-6%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Project%20Setup%20%7C%20Task%20Workflow%20%7C%20Live%20Coding-7C3AED?style=flat-square)

---

## The Mental Model

When someone gives you a blank folder or a new backend ticket, **never stare at a blank screen wondering where to start**. Senior engineers don't invent a new structure every time—they reuse the same **fixed skeleton** (80% of the setup) and only customize the **domain pieces** (20%: models, rules, endpoints).

---

## Part 1: Starting a Brand-New Node.js + TypeScript Project (5-Minute Setup)

Run these commands in order:

```bash
mkdir my-api && cd my-api
npm init -y
npm install express mongoose zod bcryptjs jsonwebtoken dotenv
npm install -D typescript tsx vitest supertest mongodb-memory-server @types/node @types/express @types/bcryptjs @types/jsonwebtoken @types/supertest
npx tsc --init
```

Then create the exact **minimal folder skeleton**:

```text
src/
├── app.ts            # Express app + routes + error handler
├── server.ts         # DB connect + app.listen()
├── models.ts         # Mongoose schemas & indexes
├── middleware.ts     # AppError, asyncHandler, auth, validate, idempotency, errorHandler
├── services/         # Business logic (1 file per feature)
├── routes/           # Express routers + Zod schemas (1 file per feature)
└── tests/            # setup.ts + api.test.ts
```

---

## Part 2: What Stays Fixed vs. What Changes Per Project

| File | Always Fixed (Reuse As-Is) | Changes Per Project (Your Domain) |
| :--- | :--- | :--- |
| `tsconfig.json` | Strict mode flags (`strict: true`, `noImplicitAny`) | Nothing |
| `src/server.ts` | `mongoose.connect`, `app.listen`, `SIGINT`/`SIGTERM` shutdown | Default DB name / port |
| `src/middleware.ts` | `AppError`, `asyncHandler`, `requireAuth`, `requireRole`, `validate`, `idempotencyMiddleware`, `errorHandler` | Role names (`'user' \| 'admin' \| 'driver'`) |
| `src/app.ts` | `express.json()`, `/health`, `notFoundHandler`, `errorHandler` | Which routers you mount (`/bookings`, `/orders`, etc.) |
| `src/models.ts` | `timestamps: true`, safe `mongoose.models.X \|\|` export | Your schemas, fields, and unique/partial indexes |
| `src/services/*.ts` | `runInTransaction` helper, throwing `AppError` | Your business rules, atomic updates, and calculations |
| `src/routes/*.ts` | `validate(schema)` + `asyncHandler(...)` pattern | Endpoint paths, Zod schemas, and HTTP status codes |
| `src/tests/setup.ts` | `MongoMemoryReplSet`, `clearTestDb`, `teardownTestDb` | Which models you pass to `syncIndexes()` |

---

## Part 3: When Someone Gives You a New Task (The 5-Step Checklist)

Suppose a teammate or interviewer says: *"Add a wallet-to-wallet transfer endpoint."* Follow this exact order—**bottom to top**:

1. **Clarify the rules (2 minutes before coding):**
   - What inputs are required? (`toUserId`, `amount`)
   - What can go wrong? (`amount <= 0`, self-transfer, insufficient balance, double-click retry)
   - Does it touch multiple documents? (Yes -> needs a **Transaction** + **Atomic debit**)
2. **Data first (`src/models.ts`):**
   - Do you need a new schema or index? Add it here first.
3. **Business logic (`src/services/<feature>.service.ts`):**
   - Write a pure async function (`transferFunds`). Enforce rules, use atomic `$inc`/`$gte` or `runInTransaction`, throw `AppError` with the right status code (`400`, `403`, `404`, `409`).
4. **HTTP wiring (`src/routes/<feature>.routes.ts` -> `src/app.ts`):**
   - Add a Zod schema, pick the middleware chain (`requireAuth` -> `idempotencyMiddleware` -> `validate` -> `asyncHandler`), and mount the router in `src/app.ts` if it's a new feature.
5. **Prove it works (`src/tests/api.test.ts`):**
   - Write 1 happy-path test + 1 error/concurrency test, then run `npx tsc --noEmit && npm test`.

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
|  | [↑ Track Index](../README.md) | [01. JavaScript & TypeScript Essentials →](./01-js-ts-essentials.md) |
