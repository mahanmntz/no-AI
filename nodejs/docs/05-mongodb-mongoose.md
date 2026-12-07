# 05. MongoDB & Mongoose

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2004-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Mongoose%20%7C%20lean%20%7C%20ObjectId-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

**Mongoose** is a translator between your TypeScript code and MongoDB. By default, when Mongoose fetches a document, it wraps it in a heavy "smart object" with getters, setters, and change-tracking. When you are only **reading** data to send as JSON, calling `.lean()` tells Mongoose: *"Skip the heavy wrapper and just hand me a plain JavaScript object."* It is faster and uses less memory.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Mongoose — Connections](https://mongoosejs.com/docs/connections.html)
- [Mongoose — Faster Queries with `.lean()`](https://mongoosejs.com/docs/tutorials/lean.html)
- [Mongoose — TypeScript Support](https://mongoosejs.com/docs/typescript.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:mongoosejs.com lean typescript`
- `mongoose isValidObjectId check before findById`
- `mongoose select +passwordHash hidden field`
- `mongoose OverwriteModelError fix`

---

## 3. Clean, Copy-Ready Pattern

```ts
import mongoose from 'mongoose';
import { UserModel } from '../models/user.model';

// Safe ObjectId check + fast plain-object read with .lean()
export async function findUserById(userId: string) {
  if (!mongoose.isValidObjectId(userId)) {
    return null;
  }
  return UserModel.findById(userId).lean().exec();
}

// Explicitly include a `select: false` field only when needed (e.g., login)
export async function findUserForLogin(email: string) {
  return UserModel.findOne({ email: email.toLowerCase() })
    .select('+passwordHash')
    .lean()
    .exec();
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/config/database.ts`](../project/src/config/database.ts): Safe `connectDatabase` and `disconnectDatabase` helpers that avoid opening duplicate connections.
- [`nodejs/project/src/repositories/user.repository.ts`](../project/src/repositories/user.repository.ts): Uses `mongoose.isValidObjectId()`, `.select('+passwordHash')`, and `.lean()`.
- [`nodejs/project/src/models/user.model.ts`](../project/src/models/user.model.ts): Uses `(mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>(...)` to prevent `OverwriteModelError` in hot-reload and test runners.

---

## 5. Live Coding Gotchas

1. **Passing an invalid string to `findById('not-an-id')`:** Mongoose throws a `CastError` (HTTP 500 if unhandled). Always guard with `mongoose.isValidObjectId(id)` and return `null` (HTTP 404).
2. **Forgetting `{ new: true }` on `findOneAndUpdate`:** By default, Mongoose returns the **old** document *before* the update. Always pass `{ new: true }` when you want the updated document.
3. **Leaking `passwordHash` in JSON responses:** Set `select: false` on `passwordHash` in the schema and only opt in with `.select('+passwordHash')` inside the login flow.

---

## 6. 10-Minute No-AI Drill

Write a repository method `findRecentBookingsByResource(resourceId: string, limit: number)` that:
1. Queries `BookingModel` by `resourceId`.
2. Selects only `resourceId`, `slotStart`, `status`, and `amount`.
3. Sorts by `slotStart` descending, applies `limit`, and returns plain objects using `.lean()`.
