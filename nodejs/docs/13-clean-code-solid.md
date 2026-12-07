# 13. Clean Code & SOLID Principles

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2009%2C%2010-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-SOLID%20%7C%20Dependency%20Injection%20%7C%20Clean%20Code-7C3AED?style=flat-square)

---

## The Mental Model

Think of **USB-C ports** instead of soldered wires. If `BookingService` hardcodes `new WalletRepository()` and `mongoose.startSession()` inside its methods, the wires are soldered shut—you cannot unit-test it without booting MongoDB.

By injecting small interfaces (`IBookingRepository`, `IWalletRepository`, `TransactionRunner`) through the constructor, you give every service clean USB-C ports: plug in real Mongoose repositories in production, and 5-line Vitest fakes in unit tests.

---

## No-AI Survival Kit

### Official Documentation
- [Clean Code JavaScript](https://github.com/ryanmcdermott/clean-code-javascript)
- [TypeScript Handbook — Classes & Parameter Properties](https://www.typescriptlang.org/docs/handbook/2/classes.html#parameter-properties)

### Exact Google Search Queries (Mid-Live-Coding)
- `constructor dependency injection typescript without framework`
- `solid dependency inversion repository pattern nodejs`
- `typescript parameter properties private readonly`

---

## Core Pattern

```ts
// Depend on narrow interfaces, provide production defaults where ergonomic
export class BookingService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly walletRepo: IWalletRepository,
    private readonly runInTransaction: TransactionRunner = defaultTransactionRunner
  ) {}
}
```

---

## Building the Project — Step 13

Look at how `BookingService` combines Single Responsibility, Dependency Inversion, and clean error mapping—allowing our unit tests (Step 15) to run in 3ms with zero DB connection.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/services/booking.service.ts`](../projects/01-booking-wallet-api/src/services/booking.service.ts)

```ts
// [Step 09: Relations & Business Logic] & [Step 13: Clean Code & SOLID]
// Constructor-injected dependencies for clean unit testing & transactional orchestration
export class BookingService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly walletRepo: IWalletRepository,
    private readonly runInTransaction: TransactionRunner = defaultTransactionRunner
  ) {}

  async createBooking(userId: string, dto: CreateBookingDto): Promise<BookingRecord> {
    if (dto.amount <= 0) {
      throw new AppError('Booking amount must be greater than 0', 400, 'INVALID_AMOUNT');
    }

    try {
      return await this.runInTransaction(async (session) => {
        // 1. Atomically deduct balance only if balance >= amount
        const debitedWallet = await this.walletRepo.debitAtomic(
          userId,
          dto.amount,
          session
        );
        if (!debitedWallet) {
          throw new AppError(
            'Insufficient wallet balance',
            400,
            'INSUFFICIENT_BALANCE'
          );
        }

        // 2. Create confirmed booking (protected by Partial Unique Index)
        return this.bookingRepo.create(
          {
            userId,
            resourceId: dto.resourceId,
            slotStart: dto.slotStart,
            amount: dto.amount,
          },
          session
        );
      });
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        throw new AppError(
          'This slot is already booked',
          409,
          'SLOT_ALREADY_BOOKED'
        );
      }
      throw err;
    }
  }
```

---

## Live Coding Gotchas

1. **Installing heavy DI containers (`inversify`, `tsyringe`) in a live interview:** Plain constructor injection needs zero libraries and zero decorators.
2. **Fat "God" services:** Keep each service focused on one aggregate (`AuthService`, `WalletService`, `BookingService`) and extract pure helpers like `isDuplicateKeyError`.
3. **Vague naming (`handleData`, `res2`, `flag`):** Name variables after domain concepts (`debitedWallet`, `cancelledBooking`, `isOwner`) so the code reads like plain English.

---

## 10-Minute No-AI Drill

Refactor the tightly-coupled function below so it uses constructor Dependency Injection and can be unit-tested without hitting a real email provider or database:

```ts
async function sendReceipt(bookingId: string) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new Error('Not found');
  await smtpClient.sendMail({ to: booking.userId, subject: `Receipt: $${booking.amount}` });
}
```

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
export interface IMailer {
  sendMail(input: { to: string; subject: string }): Promise<void>;
}

export class ReceiptService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly mailer: IMailer
  ) {}

  async sendReceipt(bookingId: string): Promise<void> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }

    await this.mailer.sendMail({
      to: booking.userId.toString(),
      subject: `Receipt: $${booking.amount}`,
    });
  }
}
```

**Why this works:**
- `ReceiptService` depends only on `IBookingRepository` and `IMailer`—zero coupling to Mongoose or SMTP.
- In unit tests, you pass `{ sendMail: vi.fn() }` and assert `expect(mailer.sendMail).toHaveBeenCalledOnce()`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 12. Idempotency](./12-idempotency.md) | [↑ Track Index](../README.md) | [14. Layered Architecture & Project Structure →](./14-layered-architecture.md) |
