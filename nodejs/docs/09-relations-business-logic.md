# 09. Entity Relations & Business Logic

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2005%2C%2007-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-9%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Domain%20Rules%20%7C%20Services%20%7C%20Thin%20Controllers-7C3AED?style=flat-square)

---

## The Mental Model

Think of a **Controller** as a hotel front desk and a **Service** as the operations manager. The front desk only translates HTTP (`req.body`, `req.params`, `res.status(201)`). The operations manager enforces **domain invariants**: *"Is the deposit positive? Does this caller own the booking or hold an admin role? Does the wallet exist?"*

Because Services never import `express`, you can run the exact same business logic from HTTP routes, cron jobs, message queues, or 2-millisecond unit tests.

---

## No-AI Survival Kit

### Official Documentation
- [Martin Fowler — Service Layer](https://martinfowler.com/eaaCatalog/serviceLayer.html)
- [Node.js Best Practices — Structure by Components](https://github.com/goldbergyoni/nodebestpractices#-1-project-architecture-practices)

### Exact Google Search Queries (Mid-Live-Coding)
- `thin controller fat service express typescript`
- `resource ownership authorization check service layer`
- `decouple business logic from express req res`

---

## Core Pattern

```ts
// Service enforces ownership + domain rules without touching Express
const isOwner = existing.userId.toString() === actor.userId;
if (!isOwner && actor.role !== 'admin') {
  throw new AppError('You are not allowed to cancel this booking', 403, 'FORBIDDEN');
}
```

---

## Building the Project — Step 09

Plugging into `WalletRepository` (Step 05) and `AppError` (Step 07), we implement `WalletService` to own wallet domain rules—keeping `WalletController` to 15 lines of pure HTTP translation.

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/services/wallet.service.ts`](../projects/01-booking-wallet-api/src/services/wallet.service.ts)

```ts
import { IWalletRepository, WalletRecord } from '../repositories/wallet.repository';
import { AppError } from '../utils/appError';

// [Step 09: Relations & Business Logic] Wallet domain rules (no Express imports)
export class WalletService {
  constructor(private readonly walletRepo: IWalletRepository) {}

  async getWallet(userId: string): Promise<WalletRecord> {
    const wallet = await this.walletRepo.findByUserId(userId);
    if (!wallet) {
      throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
    }
    return wallet;
  }

  async deposit(userId: string, amount: number): Promise<WalletRecord> {
    if (amount <= 0) {
      throw new AppError('Deposit amount must be greater than 0', 400, 'INVALID_AMOUNT');
    }

    const updated = await this.walletRepo.credit(userId, amount);
    if (!updated) {
      throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
    }
    return updated;
  }
}
```

---

## Live Coding Gotchas

1. **Importing `Request` / `Response` inside a Service:** Couples your domain logic to HTTP and forces ugly mock `req`/`res` objects in unit tests.
2. **Skipping domain checks because Zod already ran:** Services can be called from internal jobs or other services, not just HTTP. Keep core invariants (`amount <= 0`) inside the service too.
3. **Forgetting ownership checks on `:id` routes:** `requireAuth` proves *who* the caller is; the service must still prove they *own* the target booking.

---

## 10-Minute No-AI Drill

Write a `getBookingById(bookingId: string, actor: AuthUser)` method for `BookingService` that returns the booking only if it exists and `actor` is either the owner or an `admin` (throwing `404` or `403` otherwise).

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
async getBookingById(bookingId: string, actor: AuthUser): Promise<BookingRecord> {
  const booking = await this.bookingRepo.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  const isOwner = booking.userId.toString() === actor.userId;
  if (!isOwner && actor.role !== 'admin') {
    throw new AppError('You are not allowed to view this booking', 403, 'FORBIDDEN');
  }

  return booking;
}
```

**Why this works:**
- Checks existence (`404`) before authorization (`403`) cleanly.
- Compares `booking.userId.toString()` because MongoDB stores `ObjectId` while JWT `actor.userId` is a `string`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 08. Async Programming & Promises](./08-async-promises.md) | [↑ Track Index](../README.md) | [10. Database Transactions & Atomic Operations →](./10-transactions-atomic-ops.md) |
