# 13. Clean Code & SOLID Principles

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2009-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-SOLID%20%7C%20Dependency%20Injection%20%7C%20Clean%20Code-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

**SOLID** sounds academic, but in everyday backend work it mostly comes down to two practical habits:
1. **Single Responsibility (S):** Every file and function should do **one clear job**. A controller handles HTTP; a service enforces rules; a repository talks to MongoDB.
2. **Dependency Inversion / Injection (D):** Instead of `BookingService` hardcoding `new WalletRepository()` inside itself, you **pass `walletRepo` into the constructor**. That way, in production you pass the real Mongoose repository, and in unit tests you pass a 5-line fake object — no magic DI framework needed!

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Clean Code JavaScript (Community Guide)](https://github.com/ryanmcdermott/clean-code-javascript)
- [TypeScript Handbook — Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `constructor dependency injection typescript without framework`
- `solid principles nodejs express practical example`
- `small single purpose functions refactoring tips`

---

## 3. Clean, Copy-Ready Pattern

```ts
// Depend on an interface, not a concrete Mongoose model!
export interface IWalletRepository {
  findByUserId(userId: string): Promise<WalletRecord | null>;
  credit(userId: string, amount: number): Promise<WalletRecord | null>;
  debitAtomic(userId: string, amount: number): Promise<WalletRecord | null>;
}

export class BookingService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly walletRepo: IWalletRepository,
    private readonly runInTransaction: TransactionRunner = defaultTransactionRunner
  ) {}
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/repositories/wallet.repository.ts`](../project/src/repositories/wallet.repository.ts): Exports `IWalletRepository` interface alongside `WalletRepository` class.
- [`nodejs/project/src/services/booking.service.ts`](../project/src/services/booking.service.ts): Receives `IBookingRepository`, `IWalletRepository`, and `TransactionRunner` via constructor injection.
- [`nodejs/project/src/tests/unit/booking.service.test.ts`](../project/src/tests/unit/booking.service.test.ts): Injects lightweight Vitest mocks and a passthrough transaction runner, running 4 unit tests in **3 milliseconds** with zero database connection.

---

## 5. Live Coding Gotchas

1. **Over-engineering with heavy DI containers in a 45-minute interview:** Plain constructor injection (`new BookingService(bookingRepo, walletRepo)`) is clean, zero-dependency, and instantly readable.
2. **Giant 200-line functions:** If a function validates input, queries 3 collections, formats JSON, and sends emails, break it into small helpers with clear verb names (`debitAtomic`, `isDuplicateKeyError`, `buildAuthResult`).
3. **Vague variable names (`data`, `res2`, `temp`):** Use domain names (`debitedWallet`, `cancelledBooking`, `idempotencyKey`) so any reviewer understands the code on the first read.

---

## 6. 10-Minute No-AI Drill

Take a 30-line Express route handler that directly imports `UserModel`, hashes a password, creates a user, and signs a JWT, and refactor it into:
1. `IUserRepository`
2. `AuthService` (constructor-injected)
3. Thin `AuthController`
