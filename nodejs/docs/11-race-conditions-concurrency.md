# 11. Race Conditions & Concurrency

![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-EF4444?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2004%2C%2010-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Concurrency%20%7C%20Double%20Booking%20%7C%20Double%20Spend-7C3AED?style=flat-square)

---

## The Mental Model

A **Time-of-Check to Time-of-Use (TOCTOU)** race is like two drivers eyeing the last parking spot from opposite ends of the aisle. Both check *"Is it empty?"* (`findOne() === null`), both see *"Yes!"*, and both accelerate into the same spot.

In Node.js, `await` yields control back to the Event Loop—meaning two concurrent HTTP requests can **both** pass your JavaScript `if` check before either writes to MongoDB. **Never guard shared state with read-then-write JS checks.** Push the guard into MongoDB using:
1. **Partial Unique Indexes** (blocks double-booking).
2. **Atomic Conditional Updates** (blocks double-spend and double-refund).

---

## No-AI Survival Kit

### Official Documentation
- [MongoDB — Write Operations Atomicity](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [MongoDB — Unique Partial Indexes](https://www.mongodb.com/docs/manual/core/index-partial/#unique-constraint)

### Exact Google Search Queries (Mid-Live-Coding)
- `mongodb prevent double booking partial unique index`
- `mongodb duplicate key error code 11000 typescript`
- `prevent double refund concurrent cancel mongodb findOneAndUpdate`

---

## Core Pattern

```ts
// Guard 1: Map MongoDB duplicate key error (11000) to HTTP 409 Conflict
function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}
```

---

## Building the Project — Step 11

Plugging into the Partial Unique Index (Step 04) and `debitAtomic` (Step 10), we add `cancelAtomic()` in `BookingRepository` so two simultaneous cancel requests can never double-refund a wallet.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/services/booking.service.ts`](../projects/01-booking-wallet-api/src/services/booking.service.ts)

```ts
  // [Step 11: Race Conditions] Atomic status transition: only cancels if currently confirmed
  async cancelAtomic(
    bookingId: string,
    session?: ClientSession
  ): Promise<BookingRecord | null> {
    if (!mongoose.isValidObjectId(bookingId)) {
      return null;
    }
    return BookingModel.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(bookingId), status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true, session }
    )
      .lean<BookingRecord>()
      .exec();
  }
```

---

## Live Coding Gotchas

1. **Relying on `findOne()` before `create()`:** Works in manual Postman testing, fails catastrophically under `Promise.all` load.
2. **Forgetting concurrent double-cancellation:** If a user double-clicks "Cancel", both requests can read `status: 'confirmed'` and refund the wallet twice unless you use an atomic `status: 'confirmed' -> 'cancelled'` transition.
3. **Not testing concurrency with `Promise.all`:** You haven't proven your concurrency guard works until an integration test fires simultaneous requests and asserts `[201, 409]` (see Step 15).

---

## 10-Minute No-AI Drill

Write an atomic repository method `claimCouponAtomic(couponId: string)` that decrements `remainingUses` by `1` **only if** `remainingUses > 0`, returning the updated coupon or `null` if sold out.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
export async function claimCouponAtomic(couponId: string) {
  return CouponModel.findOneAndUpdate(
    { _id: couponId, remainingUses: { $gt: 0 } },
    { $inc: { remainingUses: -1 } },
    { new: true }
  )
    .lean()
    .exec();
}
```

**Why this works:**
- MongoDB evaluates `{ _id, remainingUses: { $gt: 0 } }` and applies `{ $inc: { remainingUses: -1 } }` under a single document write lock.
- Even if 100 users hit the endpoint at the exact same millisecond for the last coupon, exactly 1 gets a document and 99 get `null`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 10. Database Transactions & Atomic Operations](./10-transactions-atomic-ops.md) | [↑ Track Index](../README.md) | [12. Idempotency →](./12-idempotency.md) |
