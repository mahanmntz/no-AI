# 15. Unit & Integration Testing

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2011%2C%2012%2C%2014-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Vitest%20%7C%20Supertest%20%7C%20MongoMemoryReplSet-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

- **Unit Tests** test **one single part** in isolation (like testing a car's brake pedal on a workbench). They use fake repositories, run in milliseconds, and verify business rules (`if balance is too low, throw 400`).
- **Integration Tests** start the **whole car** (Express app + real MongoDB in-memory replica set) and send real HTTP requests using `supertest`. They prove that routes, Zod validation, JWT auth, Partial Unique Indexes, transactions, and idempotency all work together.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Vitest Documentation](https://vitest.dev/guide/)
- [Supertest (npm)](https://www.npmjs.com/package/supertest)
- [mongodb-memory-server — Replica Set](https://typegoose.github.io/mongodb-memory-server/docs/guides/quick-start-guide/)

### Exact Google Search Queries (Mid-Live-Coding)
- `vitest supertest express typescript example`
- `mongodb-memory-server MongoMemoryReplSet transactions`
- `vitest expect rejects toMatchObject`

---

## 3. Clean, Copy-Ready Pattern

```ts
// Integration test proving double-booking protection with Promise.all
const [resA, resB] = await Promise.all([
  request(app).post('/api/v1/bookings').set('Authorization', `Bearer ${tokenA}`).send(payload),
  request(app).post('/api/v1/bookings').set('Authorization', `Bearer ${tokenB}`).send(payload),
]);

const statuses = [resA.status, resB.status].sort();
expect(statuses).toEqual([201, 409]);
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/tests/setup.ts`](../project/src/tests/setup.ts): Boots `MongoMemoryReplSet` (enabling real MongoDB transactions with zero external setup) and calls `syncIndexes()` on all models.
- [`nodejs/project/src/tests/unit/wallet.service.test.ts`](../project/src/tests/unit/wallet.service.test.ts) & [`nodejs/project/src/tests/unit/booking.service.test.ts`](../project/src/tests/unit/booking.service.test.ts): Fast unit tests for business logic.
- [`nodejs/project/src/tests/integration/auth.integration.test.ts`](../project/src/tests/integration/auth.integration.test.ts), [`booking.integration.test.ts`](../project/src/tests/integration/booking.integration.test.ts), and [`concurrency-idempotency.integration.test.ts`](../project/src/tests/integration/concurrency-idempotency.integration.test.ts): Full HTTP integration tests including race conditions and idempotency replays.

---

## 5. Live Coding Gotchas

1. **Forgetting to clear collections between tests (`beforeEach`):** Leftover documents from Test 1 will randomly break Test 2.
2. **Not awaiting `syncIndexes()` in test setup:** Unique and Partial Unique Indexes are built asynchronously; without `await Model.syncIndexes()`, your concurrency test may allow duplicates!
3. **Only testing the "happy path":** Always test `400` validation errors, `401`/`403` auth errors, `409` conflicts, and concurrent `Promise.all` edge cases.

---

## 6. 10-Minute No-AI Drill

Run `npm test` inside `nodejs/project/`. Then add a new unit test in [`booking.service.test.ts`](../project/src/tests/unit/booking.service.test.ts) verifying that an `admin` user **is** allowed to cancel another user's booking.
