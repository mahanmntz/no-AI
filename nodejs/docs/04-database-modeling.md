# 04. Database Design & Modeling

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2003-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-MongoDB%20%7C%20Indexes%20%7C%20Partial%20Unique-7C3AED?style=flat-square)

---

## The Mental Model

An **index** is the index at the back of a 1,000-page textbook: without it, MongoDB reads every page (a `COLLSCAN`) to find one booking. Even more importantly in backend engineering, **unique and partial unique indexes are your last line of defense for data integrity**—they enforce invariants inside the database engine even when 10 Node.js pods are racing simultaneously.

**Embedding vs. Referencing rule of thumb:**
- **Embed** small, bounded data that is always read together (e.g., an address object).
- **Reference** (`ObjectId`) anything that grows without bound (`bookings` for a `user`) or needs independent atomic updates (`wallet` balance).

---

## No-AI Survival Kit

### Official Documentation
- [MongoDB — Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/)
- [MongoDB — Partial Indexes](https://www.mongodb.com/docs/manual/core/index-partial/)
- [MongoDB — Compound Indexes](https://www.mongodb.com/docs/manual/core/index-compound/)
- [MongoDB — TTL Indexes](https://www.mongodb.com/docs/manual/core/index-ttl/)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:mongodb.com partial unique index partialFilterExpression`
- `mongoose compound index sort order -1`
- `mongodb ttl index expireAfterSeconds 0`
- `mongoose schema select false passwordHash`

---

## Core Pattern

```ts
// Partial Unique Index: only ONE 'confirmed' booking per (resourceId, slotStart).
// Cancelled bookings are excluded from the index so the slot can be re-booked!
bookingSchema.index(
  { resourceId: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'confirmed' },
  }
);

// Compound index matching our paginated query: { userId } sorted by createdAt DESC
bookingSchema.index({ userId: 1, createdAt: -1 });
```

---

## Building the Project — Step 04

We model `User`, `Wallet`, and `Booking` as separate collections linked by `userId`. Notice how `booking.model.ts` encodes both performance (compound index) and concurrency safety (Partial Unique Index) right in the schema.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/models.ts`](../projects/01-booking-wallet-api/src/models.ts)

```ts
const bookingSchema = new Schema<IBooking>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    resourceId: { type: String, required: true, trim: true },
    slotStart: { type: Date, required: true },
    amount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

// [Step 04: Database Modeling] & [Step 11: Race Conditions]
// Partial Unique Index: prevents double-booking the same resource & slot
// while still allowing cancelled slots to be booked again.
bookingSchema.index(
  { resourceId: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'confirmed' },
  }
);

// Compound index for fast paginated listing of a user's bookings
bookingSchema.index({ userId: 1, createdAt: -1 });
```

Also see [`user.model.ts`](../projects/01-booking-wallet-api/src/models.ts) (unique `email`, `passwordHash` with `select: false`) and [`wallet.model.ts`](../projects/01-booking-wallet-api/src/models.ts) (unique `userId`, `balance` with `min: 0`).

---

## Live Coding Gotchas

1. **Using a plain unique index on `{ resourceId, slotStart }`:** Once a user cancels, nobody can ever book that slot again because the cancelled document still occupies the unique key. Always use `partialFilterExpression`.
2. **Ignoring the ESR rule (Equality, Sort, Range) on compound indexes:** Put equality fields (`userId: 1`) *before* sort fields (`createdAt: -1`).
3. **Forgetting `await Model.syncIndexes()` in tests:** In-memory MongoDB starts empty; if you run concurrency tests before indexes finish building, duplicate rows slip through.

---

## 10-Minute No-AI Drill

Write the Mongoose index definitions for a `CouponRedemption` schema (`couponCode`, `userId`, `redeemedAt`, `expiresAt`) that:
1. Prevents the same user from redeeming the same coupon twice.
2. Automatically deletes records once `expiresAt` passes.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
// 1. One redemption per (couponCode, userId)
couponRedemptionSchema.index({ couponCode: 1, userId: 1 }, { unique: true });

// 2. TTL index: MongoDB deletes the document once current time >= expiresAt
couponRedemptionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

**Why this works:**
- Compound unique index `{ couponCode: 1, userId: 1 }` blocks concurrent double-redemptions at the DB level (throwing error `11000`).
- `expireAfterSeconds: 0` tells MongoDB to use the exact `Date` stored in `expiresAt` as the expiration timestamp.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 03. REST API Design & Implementation](./03-rest-api-design.md) | [↑ Track Index](../README.md) | [05. MongoDB & Mongoose →](./05-mongodb-mongoose.md) |
