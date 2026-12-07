# 15. Unit & Integration Testing

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2011%2C%2012%2C%2014-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Vitest%20%7C%20Supertest%20%7C%20MongoMemoryReplSet-7C3AED?style=flat-square)

---

## The Mental Model

Think of **aircraft testing**:
- **Unit Tests** test a single component on a lab bench (e.g., `BookingService` with fake repositories and a passthrough transaction runner). They run in **milliseconds** and verify every branch (`INSUFFICIENT_BALANCE`, `403 FORBIDDEN`, `11000 -> 409`).
- **Integration Tests** take the whole plane to the runway (`createApp()` + `supertest` + `MongoMemoryReplSet`). They prove that real HTTP requests, Zod validation, JWT auth, Partial Unique Indexes, MongoDB transactions, and `Idempotency-Key` replays all work together end-to-end.

---

## No-AI Survival Kit

### Official Documentation
- [Vitest Guide](https://vitest.dev/guide/)
- [Supertest (npm)](https://www.npmjs.com/package/supertest)
- [mongodb-memory-server — Replica Set](https://typegoose.github.io/mongodb-memory-server/docs/guides/quick-start-guide/)

### Exact Google Search Queries (Mid-Live-Coding)
- `vitest supertest express typescript setup`
- `mongodb-memory-server MongoMemoryReplSet wiredTiger transactions`
- `vitest expect rejects toMatchObject`

---

## Core Pattern

```ts
// Unit test: inject fake repos + passthrough transaction runner (zero DB needed)
const passthroughTx: TransactionRunner = async (work) => work(undefined);

const service = new BookingService(bookingRepo, walletRepo, passthroughTx);
await expect(service.createBooking(userId, dto)).rejects.toMatchObject({
  statusCode: 409,
  code: 'SLOT_ALREADY_BOOKED',
});
```

---

## Building the Project — Step 15

We boot an in-memory MongoDB Replica Set in `setup.ts` (so `npm test` requires **zero** external database setup) and explicitly call `syncIndexes()` so Partial Unique Indexes are active before concurrency tests fire.

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/tests/setup.ts`](../projects/01-booking-wallet-api/src/tests/setup.ts)

```ts
// [Step 15: Unit & Integration Testing] In-memory MongoDB Replica Set for real transaction tests
export async function setupTestDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });

  await mongoose.connect(replSet.getUri());

  // Ensure all unique & partial unique indexes are built before tests run
  await Promise.all([
    UserModel.syncIndexes(),
    WalletModel.syncIndexes(),
    BookingModel.syncIndexes(),
    IdempotencyKeyModel.syncIndexes(),
  ]);
}
```

See all 5 test suites in [`nodejs/projects/01-booking-wallet-api/src/tests/`](../projects/01-booking-wallet-api/src/tests/api.test.ts).

---

## Live Coding Gotchas

1. **Skipping `Model.syncIndexes()` in test setup:** Unique indexes build asynchronously; without `syncIndexes()`, your double-booking test will flake or pass falsely.
2. **Sharing state between tests:** Always wipe collections in `beforeEach(() => clearTestDatabase())` so tests are 100% order-independent.
3. **Only testing `200`/`201` happy paths:** Interviewers look for negative tests (`400`, `401`, `403`, `409`) and concurrent `Promise.all` tests.

---

## 10-Minute No-AI Drill

Write a unit test for `BookingService.cancelBooking` verifying that an **`admin`** user *is* allowed to cancel another user's booking and that the **owner's** wallet (not the admin's) receives the refund.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
it('allows an admin to cancel another user booking and refunds the owner wallet', async () => {
  const adminId = new mongoose.Types.ObjectId().toString();
  const bookingRepo = createMockBookingRepo({
    findById: vi.fn().mockResolvedValue(sampleBooking),
    cancelAtomic: vi
      .fn()
      .mockResolvedValue({ ...sampleBooking, status: 'cancelled' }),
  });
  const walletRepo = createMockWalletRepo({
    credit: vi.fn().mockResolvedValue({ balance: 150 }),
  });
  const service = new BookingService(bookingRepo, walletRepo, passthroughTx);

  const result = await service.cancelBooking(bookingId, {
    userId: adminId,
    email: 'admin@example.com',
    role: 'admin',
  });

  expect(result.status).toBe('cancelled');
  // Must refund sampleBooking.userId (owner), NOT adminId!
  expect(walletRepo.credit).toHaveBeenCalledWith(userId, 50, undefined);
});
```

**Why this works:**
- Proves RBAC admin override works without breaking the critical financial invariant: the refund goes to `existing.userId`, never `actor.userId`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 14. Layered Architecture & Project Structure](./14-layered-architecture.md) | [↑ Track Index](../README.md) | [16. Git Branching & Merge Workflow →](./16-git-branch-merge-workflow.md) |
