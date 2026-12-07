# 04. Database Design & Modeling

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2003-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-MongoDB%20%7C%20Indexes%20%7C%20Schema%20Design-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

Think of a database like a filing cabinet. **Embedding** puts related papers in the same folder (fast to read together, but the folder gets too fat if it grows forever). **Referencing** puts a separate folder in another drawer and writes its ID on a sticky note (`userId`).

**Indexes** are the alphabetical tabs on the folders. Without an index, MongoDB has to open *every single folder* (a full collection scan) to find one booking. With the right index, it jumps straight to the exact folder in milliseconds — and **Unique / Partial Unique Indexes** also enforce data integrity at the database level!

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [MongoDB — Data Modeling Introduction](https://www.mongodb.com/docs/manual/data-modeling/)
- [MongoDB — Partial Indexes](https://www.mongodb.com/docs/manual/core/index-partial/)
- [MongoDB — Compound Indexes](https://www.mongodb.com/docs/manual/core/index-compound/)
- [MongoDB — TTL Indexes](https://www.mongodb.com/docs/manual/core/index-ttl/)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:mongodb.com partial unique index example`
- `mongoose schema compound index syntax`
- `mongodb ttl index expireAfterSeconds 0`
- `mongodb embedding vs referencing rules`

---

## 3. Clean, Copy-Ready Pattern

```ts
// 1. Unique index: one wallet per user
walletSchema.index({ userId: 1 }, { unique: true });

// 2. Partial Unique Index: only ONE 'confirmed' booking per resource + slot
//    (cancelled bookings are ignored by the index, so the slot can be re-booked!)
bookingSchema.index(
  { resourceId: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'confirmed' },
  }
);

// 3. Compound index: fast paginated listing of a user's newest bookings
bookingSchema.index({ userId: 1, createdAt: -1 });
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/models/user.model.ts`](../project/src/models/user.model.ts): Unique `email` index; `passwordHash` has `select: false` so it is never leaked by accident.
- [`nodejs/project/src/models/wallet.model.ts`](../project/src/models/wallet.model.ts): References `User` via `userId` (unique 1-to-1) and enforces `min: 0` on `balance`.
- [`nodejs/project/src/models/booking.model.ts`](../project/src/models/booking.model.ts): References `User`, uses a **Partial Unique Index** to prevent double-booking, and a **Compound Index** for pagination.
- [`nodejs/project/src/models/idempotencyKey.model.ts`](../project/src/models/idempotencyKey.model.ts): Uses a compound unique index `{ key: 1, userId: 1 }` and a **TTL index** on `expiresAt`.

---

## 5. Live Coding Gotchas

1. **Using a regular unique index on `(resourceId, slotStart)`:** If a user cancels a booking, nobody can ever book that slot again! Always use a **Partial Unique Index** filtered on `{ status: 'confirmed' }`.
2. **Embedding unbounded arrays:** Never store `bookings: []` inside the `User` document — it will eventually hit MongoDB's 16 MB document limit.
3. **Forgetting to build indexes in tests:** In-memory test databases need `await Model.syncIndexes()` before concurrency tests run, otherwise unique constraints won't fire.

---

## 6. 10-Minute No-AI Drill

Design the MongoDB schema and indexes for a **Coupon** system where:
- Each coupon has a unique `code`.
- Each user can redeem a given coupon **at most once**.
- Expired coupons are automatically deleted after `expiresAt`.
