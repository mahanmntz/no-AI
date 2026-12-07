# 11. Race Conditions & Concurrency

![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-EF4444?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2004%2C%2010-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Concurrency%20%7C%20Double%20Booking%20%7C%20Double%20Spend-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

Imagine two people click **"Book 10:00 AM"** at the exact same millisecond.
If your code does:
1. `const existing = await BookingModel.findOne(...)` *(Both requests see `null`!)*
2. `await BookingModel.create(...)` *(Both requests insert a booking!)*

You just **double-booked** the room. The exact same bug happens with wallets (**double-spend**) if you read `wallet.balance` into JavaScript, check `if (wallet.balance >= 60)`, and then save `wallet.balance - 60`.

**The Golden Rule:** Never rely on JavaScript `if` checks to protect shared state under concurrency. Push the guard **into the database** using **Partial Unique Indexes** and **Atomic Conditional Updates**.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [MongoDB — Atomicity and Transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [MongoDB — Unique Partial Indexes](https://www.mongodb.com/docs/manual/core/index-partial/#unique-constraint)

### Exact Google Search Queries (Mid-Live-Coding)
- `mongodb prevent double booking partial unique index`
- `mongodb error code 11000 duplicate key typescript`
- `prevent double spend race condition mongodb $gte $inc`

---

## 3. Clean, Copy-Ready Pattern

```ts
// Guard 1: Partial Unique Index in booking.model.ts prevents double-booking
bookingSchema.index(
  { resourceId: 1, slotStart: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);

// Guard 2: Map MongoDB duplicate key error (11000) to HTTP 409 Conflict
function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code?: unknown }).code === 11000;
}

// Guard 3: Atomic status transition prevents double-refund on concurrent cancels
BookingModel.findOneAndUpdate(
  { _id: bookingId, status: 'confirmed' },
  { $set: { status: 'cancelled' } },
  { new: true, session }
);
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/models/booking.model.ts`](../project/src/models/booking.model.ts): Defines the Partial Unique Index on `{ resourceId: 1, slotStart: 1 }` for `status: 'confirmed'`.
- [`nodejs/project/src/repositories/booking.repository.ts`](../project/src/repositories/booking.repository.ts): Implements `cancelAtomic()` so two simultaneous cancel requests cannot refund the wallet twice.
- [`nodejs/project/src/tests/integration/concurrency-idempotency.integration.test.ts`](../project/src/tests/integration/concurrency-idempotency.integration.test.ts): Proves both double-booking and double-spend protection using `Promise.all`!

---

## 5. Live Coding Gotchas

1. **Checking `findOne()` before `create()` and calling it "safe":** Under concurrent requests, two `findOne()` calls both return `null` before either `create()` finishes. Always enforce uniqueness with a database index.
2. **Forgetting concurrent double-cancellation:** If a user clicks "Cancel" twice quickly, both requests might see `status === 'confirmed'` and refund the wallet twice. Use `findOneAndUpdate({ _id, status: 'confirmed' }, { $set: { status: 'cancelled' } })`.
3. **Not rolling back the wallet debit when duplicate key `11000` happens:** Wrap the debit + booking insert in a transaction so the loser's wallet is untouched.

---

## 6. 10-Minute No-AI Drill

Open [`concurrency-idempotency.integration.test.ts`](../project/src/tests/integration/concurrency-idempotency.integration.test.ts) and add a 4th test that fires **two concurrent `PATCH /api/v1/bookings/:id/cancel` requests** using `Promise.all`, asserting that one returns `200`, the other returns `409`, and the wallet is refunded only **once**.
