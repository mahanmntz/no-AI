# 05. MongoDB & Mongoose

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2004-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-9%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Mongoose%20%7C%20lean%20%7C%20ObjectId-7C3AED?style=flat-square)

---

## The Mental Model

By default, Mongoose hands you a **heavy, hydrated Document** wrapped with getters, setters, dirty-tracking, and `.save()` methods—like renting a full moving truck just to carry one envelope. For read-only API responses, calling **`.lean()`** strips that wrapper and hands you a plain JavaScript object (up to 3–5x faster and far less GC pressure).

---

## No-AI Survival Kit

### Official Documentation
- [Mongoose — Connections](https://mongoosejs.com/docs/connections.html)
- [Mongoose — Faster Queries with `.lean()`](https://mongoosejs.com/docs/tutorials/lean.html)
- [Mongoose — TypeScript](https://mongoosejs.com/docs/typescript.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:mongoosejs.com lean typescript`
- `mongoose isValidObjectId guard before findById`
- `mongoose select +passwordHash hidden field`
- `mongoose OverwriteModelError fix mongoose.models`

---

## Core Pattern

```ts
// Guard invalid ObjectIds so Mongoose never throws an unhandled CastError (500)
if (!mongoose.isValidObjectId(userId)) {
  return null;
}

// Opt in to hidden fields with .select('+field') and return plain JS objects with .lean()
const user = await UserModel.findOne({ email: email.toLowerCase() })
  .select('+passwordHash')
  .lean<UserRecord>()
  .exec();
```

---

## Building the Project — Step 05

Building on our Step 04 schemas, we add an idempotent MongoDB connection helper (`database.ts`) and our first repository (`user.repository.ts`) using `.lean()`, `.select('+passwordHash')`, and `mongoose.isValidObjectId()`.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/server.ts`](../projects/01-booking-wallet-api/src/server.ts)

```ts
// [Step 05: MongoDB & Mongoose] Idempotent database connection & graceful disconnect
import mongoose from 'mongoose';

export async function connectDatabase(uri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
```

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/services/auth.service.ts`](../projects/01-booking-wallet-api/src/services/auth.service.ts)

```ts
// [Step 05: MongoDB & Mongoose] & [Step 13: Clean Code & SOLID] Repository interface + lean queries
export class UserRepository implements IUserRepository {
  async findByEmail(email: string, includePassword = false): Promise<UserRecord | null> {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.lean<UserRecord>().exec();
  }

  async findById(userId: string): Promise<UserRecord | null> {
    if (!mongoose.isValidObjectId(userId)) {
      return null;
    }
    return UserModel.findById(userId).lean<UserRecord>().exec();
  }
}
```

---

## Live Coding Gotchas

1. **Forgetting `{ new: true }` on `findOneAndUpdate`:** Mongoose returns the **pre-update** document by default. Always pass `{ new: true }` when you want the updated state.
2. **Crashing with `CastError` on bad IDs:** Passing `GET /bookings/invalid-id` straight to `findById()` throws a `CastError`. Guard with `mongoose.isValidObjectId(id)` and return `null` (404).
3. **`OverwriteModelError` in tests/hot-reload:** Export models as `(mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>('User', userSchema)`.

---

## 10-Minute No-AI Drill

Write a Mongoose repository function `findActiveBookingsByResource(resourceId: string, limit: number)` that returns only `_id`, `slotStart`, and `amount` for `status: 'confirmed'` bookings, sorted by `slotStart` ascending, using `.lean()`.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
import { BookingModel } from '../models/booking.model';

export async function findActiveBookingsByResource(
  resourceId: string,
  limit = 20
) {
  return BookingModel.find({ resourceId, status: 'confirmed' })
    .select('_id slotStart amount')
    .sort({ slotStart: 1 })
    .limit(limit)
    .lean()
    .exec();
}
```

**Why this works:**
- `.select('_id slotStart amount')` projects only the needed fields over the wire from MongoDB.
- `.sort({ slotStart: 1 })` aligns with the `{ resourceId: 1, slotStart: 1 }` index.
- `.lean().exec()` returns plain objects with a real Promise.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 04. Database Design & Modeling](./04-database-modeling.md) | [↑ Track Index](../README.md) | [06. Authentication, JWT & RBAC →](./06-auth-jwt-rbac.md) |
