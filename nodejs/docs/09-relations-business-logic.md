# 09. Entity Relations & Business Logic

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2005%2C%2007-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Domain%20Rules%20%7C%20Thin%20Controllers%20%7C%20Services-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

Think of a **Controller** as a hotel receptionist and a **Service** as the hotel manager. The receptionist only translates HTTP requests (`req.body`, `req.params`, `res.status(201)`). The manager enforces all **business rules**: *"Does this guest have enough money in their wallet? Are they allowed to cancel someone else's booking? Should we refund their wallet?"*

Keeping controllers thin means your business logic can be reused from HTTP routes, background workers, or unit tests without touching `req` or `res`.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Node.js Best Practices — Structure Your Solution by Components](https://github.com/goldbergyoni/nodebestpractices#-1-project-architecture-practices)
- [Martin Fowler — Service Layer](https://martinfowler.com/eaaCatalog/serviceLayer.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `thin controller fat service pattern nodejs express`
- `where to put business logic express typescript`
- `enforce resource ownership authorization service layer`

---

## 3. Clean, Copy-Ready Pattern

```ts
// Controller: HTTP translation ONLY (no DB calls, no business rules)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  deposit = async (req: Request, res: Response): Promise<void> => {
    const wallet = await this.walletService.deposit(req.user!.userId, req.body.amount);
    sendSuccess(res, wallet, 200);
  };
}

// Service: Pure business rules (no Express Request/Response imports!)
export class WalletService {
  constructor(private readonly walletRepo: IWalletRepository) {}

  async deposit(userId: string, amount: number): Promise<WalletRecord> {
    if (amount <= 0) {
      throw new AppError('Deposit amount must be greater than 0', 400, 'INVALID_AMOUNT');
    }
    const updated = await this.walletRepo.credit(userId, amount);
    if (!updated) throw new AppError('Wallet not found', 404, 'WALLET_NOT_FOUND');
    return updated;
  }
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/services/wallet.service.ts`](../project/src/services/wallet.service.ts): Enforces deposit rules and wallet existence checks.
- [`nodejs/project/src/services/booking.service.ts`](../project/src/services/booking.service.ts): Coordinates `BookingRepository` and `WalletRepository` for creating bookings, checking ownership/admin role on cancel, and refunding the wallet.
- [`nodejs/project/src/controllers/booking.controller.ts`](../project/src/controllers/booking.controller.ts): Stays thin — only extracts `req.user`, `req.body`, `req.query`, `req.params` and calls `sendSuccess`.

---

## 5. Live Coding Gotchas

1. **Importing `Request` or `Response` inside a Service:** Once a service depends on Express, you can no longer unit-test it cleanly without mocking HTTP objects.
2. **Putting Mongoose queries directly in controllers:** Makes it impossible to reuse logic or swap repositories in unit tests.
3. **Forgetting ownership checks:** Checking `requireAuth` only proves the user is logged in — your service must still verify `booking.userId === actor.userId || actor.role === 'admin'`.

---

## 6. 10-Minute No-AI Drill

Add a `getBookingById(bookingId: string, actor: AuthUser)` method to `BookingService` that:
1. Fetches the booking from `bookingRepo`.
2. Throws `404 BOOKING_NOT_FOUND` if missing.
3. Throws `403 FORBIDDEN` if the caller is neither the owner nor an `admin`.
