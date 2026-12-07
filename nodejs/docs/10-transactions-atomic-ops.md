# 10. Database Transactions & Atomic Operations

![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-EF4444?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2005%2C%2009-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Transactions%20%7C%20Atomic%20Ops%20%7C%20ACID-7C3AED?style=flat-square)

---

## The Mental Model

Think of a **bank escrow**. Creating a booking requires two writes: (1) deduct `$75` from the wallet and (2) insert the booking. If write #1 commits and write #2 throws a duplicate-slot error, the user just lost `$75` for nothing.

- **Atomic Conditional Update (`$gte` + `$inc`)**: Handles **single-document** invariants in one indivisible DB operation—MongoDB checks `balance >= amount` and subtracts `amount` atomically so two concurrent requests can never both pass.
- **Multi-Document Transaction (`ClientSession.withTransaction`)**: Wraps **multiple** writes across collections in an all-or-nothing envelope. If *any* step throws, MongoDB rolls back every write in the session.

---

## No-AI Survival Kit

### Official Documentation
- [Mongoose — Transactions](https://mongoosejs.com/docs/transactions.html)
- [MongoDB — `$inc` Update Operator](https://www.mongodb.com/docs/manual/reference/operator/update/inc/)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:mongoosejs.com withTransaction typescript`
- `mongodb atomic debit balance $gte $inc findOneAndUpdate`
- `mongoose Model.create array syntax session`

---

## Core Pattern

```ts
// [Step 10: Transactions & Atomic Ops] Reusable MongoDB ClientSession transaction runner
export const defaultTransactionRunner: TransactionRunner = async <T>(
  work: (session?: ClientSession) => Promise<T>
): Promise<T> => {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};
```

---

## Building the Project — Step 10

We combine `debitAtomic()` in `WalletRepository` with `runInTransaction()` in `BookingService` so wallet debit and booking creation commit or roll back together.

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/services/booking.service.ts`](../projects/01-booking-wallet-api/src/services/booking.service.ts)

```ts
  // [Step 10: Transactions & Atomic Ops] & [Step 11: Race Conditions]
  // Atomic conditional update: only deducts if balance >= amount.
  // Prevents double-spend race conditions without read-then-write bugs.
  async debitAtomic(
    userId: string,
    amount: number,
    session?: ClientSession
  ): Promise<WalletRecord | null> {
    return WalletModel.findOneAndUpdate(
      {
        userId: new mongoose.Types.ObjectId(userId),
        balance: { $gte: amount },
      },
      { $inc: { balance: -amount } },
      { new: true, session }
    )
      .lean<WalletRecord>()
      .exec();
  }
```

---

## Live Coding Gotchas

1. **Forgetting `{ session }` on one query inside `withTransaction`:** That query executes *outside* the transaction and will **not** roll back if a later step fails.
2. **Calling `Model.create(doc, { session })` instead of `Model.create([doc], { session })`:** Mongoose requires the **array form** whenever you pass an options object to `Model.create`.
3. **Trying to run transactions on a standalone MongoDB node:** Transactions require a Replica Set (use `MongoMemoryReplSet` in tests, as in Step 15).

---

## 10-Minute No-AI Drill

Write a `transfer(fromUserId: string, toUserId: string, amount: number)` method using `runInTransaction`, `walletRepo.debitAtomic`, and `walletRepo.credit` that rejects self-transfers and rolls back if the recipient wallet does not exist.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
async transfer(fromUserId: string, toUserId: string, amount: number): Promise<void> {
  if (fromUserId === toUserId) {
    throw new AppError('Cannot transfer to the same wallet', 400, 'INVALID_TRANSFER');
  }
  if (amount <= 0) {
    throw new AppError('Transfer amount must be greater than 0', 400, 'INVALID_AMOUNT');
  }

  await this.runInTransaction(async (session) => {
    const debited = await this.walletRepo.debitAtomic(fromUserId, amount, session);
    if (!debited) {
      throw new AppError('Insufficient wallet balance', 400, 'INSUFFICIENT_BALANCE');
    }

    const credited = await this.walletRepo.credit(toUserId, amount, session);
    if (!credited) {
      throw new AppError('Recipient wallet not found', 404, 'WALLET_NOT_FOUND');
    }
  });
}
```

**Why this works:**
- Both `debitAtomic` and `credit` receive the same `session`.
- If `credited` is `null` (bad `toUserId`), throwing `AppError` aborts the transaction and automatically restores `fromUserId`'s balance.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 09. Entity Relations & Business Logic](./09-relations-business-logic.md) | [↑ Track Index](../README.md) | [11. Race Conditions & Concurrency →](./11-race-conditions-concurrency.md) |
