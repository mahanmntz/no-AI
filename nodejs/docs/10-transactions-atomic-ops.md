# 10. Database Transactions & Atomic Operations

![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-EF4444?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2005%2C%2009-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Transactions%20%7C%20Atomic%20Ops%20%7C%20ACID-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

When you book a room and pay from your wallet, **two** things happen:
1. Subtract `$50` from your wallet.
2. Insert the booking record.

What if step 1 succeeds, and step 2 crashes (e.g., slot already taken)? Without a **Transaction**, your `$50` vanishes into thin air! A **MongoDB Transaction (`ClientSession`)** wraps both writes in an **"all-or-nothing"** envelope: if *any* step fails, MongoDB automatically rolls back everything.

For a **single** document update (like deducting money), an **Atomic Conditional Update** (`$inc` with a `$gte` filter) lets MongoDB check the balance and subtract it in **one indivisible step** — no read-then-write bug possible.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Mongoose — Transactions (`session.withTransaction`)](https://mongoosejs.com/docs/transactions.html)
- [MongoDB — `$inc` Operator](https://www.mongodb.com/docs/manual/reference/operator/update/inc/)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:mongoosejs.com withTransaction example`
- `mongodb atomic conditional update $gte $inc balance`
- `mongoose Model.create array syntax with session`

---

## 3. Clean, Copy-Ready Pattern

```ts
// 1. Atomic conditional debit (single document, zero race condition)
const debited = await WalletModel.findOneAndUpdate(
  { userId, balance: { $gte: amount } },
  { $inc: { balance: -amount } },
  { new: true, session }
).lean();

if (!debited) {
  throw new AppError('Insufficient wallet balance', 400, 'INSUFFICIENT_BALANCE');
}

// 2. Multi-document transaction wrapper
const session = await mongoose.startSession();
try {
  await session.withTransaction(async () => {
    await walletRepo.debitAtomic(userId, amount, session);
    await bookingRepo.create({ userId, resourceId, slotStart, amount }, session);
  });
} finally {
  await session.endSession();
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/services/auth.service.ts`](../project/src/services/auth.service.ts): Defines `defaultTransactionRunner` using `mongoose.startSession()` + `session.withTransaction()`, and uses it so registering a user and creating their wallet succeed or fail together.
- [`nodejs/project/src/repositories/wallet.repository.ts`](../project/src/repositories/wallet.repository.ts): Implements `debitAtomic(userId, amount, session)` with `{ balance: { $gte: amount } }` + `{ $inc: { balance: -amount } }`.
- [`nodejs/project/src/services/booking.service.ts`](../project/src/services/booking.service.ts): Runs both `createBooking` (debit + insert) and `cancelBooking` (cancel + refund) inside transactions.

---

## 5. Live Coding Gotchas

1. **Forgetting to pass `{ session }` to EVERY query inside the transaction:** If you forget `session` on one query, that query runs *outside* the transaction and will **not** roll back on error.
2. **Using `Model.create(doc, { session })` instead of an array:** In Mongoose, `Model.create` requires an **array** (`Model.create([doc], { session })`) when passing an options object like `{ session }`.
3. **Standalone MongoDB doesn't support transactions:** MongoDB transactions require a **Replica Set** (even a single-node replica set like `MongoMemoryReplSet` in tests).

---

## 6. 10-Minute No-AI Drill

Write a `transferFunds(fromUserId, toUserId, amount)` service method that:
1. Starts a transaction.
2. Calls `walletRepo.debitAtomic(fromUserId, amount, session)`.
3. Calls `walletRepo.credit(toUserId, amount, session)`.
4. Throws `400` if `fromUserId === toUserId` or `amount <= 0`.
