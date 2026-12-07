# 12. Idempotency

![Difficulty](https://img.shields.io/badge/Difficulty-Advanced-EF4444?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2004%2C%2011-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Idempotency--Key%20%7C%20Safe%20Retries%20%7C%20Payments-7C3AED?style=flat-square)

---

## The Mental Model

Think of an **elevator call button**: pressing "Up" once or five times produces the exact same outcome—one elevator arrives. Networks drop responses all the time; when a mobile client retries `POST /api/v1/bookings` after a timeout, **Idempotency** ensures the server replays the original response instead of charging the user twice.

The client generates a unique **`Idempotency-Key`** header per user action. The server stores `(key, userId)` with a unique index, intercepts the final JSON response, and replays it on any retry.

---

## No-AI Survival Kit

### Official Documentation
- [Stripe API — Idempotent Requests](https://docs.stripe.com/api/idempotent_requests)
- [IETF Draft — The `Idempotency-Key` HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)

### Exact Google Search Queries (Mid-Live-Coding)
- `stripe idempotency key architecture`
- `express intercept res.json idempotency middleware typescript`
- `mongodb idempotency key ttl index`

---

## Core Pattern

```text
1. Client sends Idempotency-Key: <uuid>
2. Lookup (key, userId):
   - status === 'completed'   -> Return cached statusCode + responseBody (Idempotent-Replayed: true)
   - status === 'in_progress' -> Return 409 IDEMPOTENCY_CONFLICT
3. Insert { key, userId, status: 'in_progress', expiresAt } (unique index blocks parallel races)
4. Intercept res.json(body):
   - status < 500  -> Mark 'completed' and persist responseBody
   - status >= 500 -> Delete key so client can safely retry
```

---

## Building the Project — Step 12

Plugging into `IdempotencyKeyModel` (Step 04) and `requireAuth` (Step 06), we mount `idempotencyMiddleware` on `POST /api/v1/bookings` and `POST /api/v1/wallets/deposit`.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
// [Step 12: Idempotency] Replay cached response on duplicate Idempotency-Key
export function idempotencyMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const key = req.header('Idempotency-Key')?.trim();
  if (!key) {
    return next();
  }

  const userId = req.user?.userId;
  if (!userId) {
    return next(new AppError('Authentication required for idempotency', 401, 'UNAUTHORIZED'));
  }

  void (async () => {
    try {
      const existing = await idempotencyRepo.findByKeyAndUser(key, userId);
      if (existing) {
        if (existing.status === 'completed') {
          res.setHeader('Idempotent-Replayed', 'true');
          res.status(existing.statusCode ?? 200).json(existing.responseBody);
          return;
        }
        return next(
          new AppError(
            'A request with this Idempotency-Key is already in progress',
            409,
            'IDEMPOTENCY_CONFLICT'
          )
        );
      }

      try {
        await idempotencyRepo.createInProgress({
          key,
          userId,
          method: req.method,
          path: req.originalUrl,
        });
      } catch (err) {
        if (isDuplicateKeyError(err)) {
          return next(
            new AppError(
              'A request with this Idempotency-Key is already in progress',
              409,
              'IDEMPOTENCY_CONFLICT'
            )
          );
        }
        throw err;
      }

      // Intercept res.json so we persist the final response for future retries
      const originalJson = res.json.bind(res);
      res.json = ((body: unknown) => {
        if (res.statusCode >= 500) {
          void idempotencyRepo.deleteByKeyAndUser(key, userId);
        } else {
          void idempotencyRepo.markCompleted(key, userId, res.statusCode, body);
        }
        return originalJson(body);
      }) as Response['json'];

      next();
    } catch (err) {
      next(err);
    }
  })();
}
```

---

## Live Coding Gotchas

1. **Not scoping the key by `userId`:** A global `key` index lets User B guess or collide with User A's key and read User A's cached response. Always use `{ key: 1, userId: 1 }`.
2. **Caching `500` server errors:** If the DB briefly blipped, caching the `500` locks the client out of retrying with that key. Delete `in_progress` keys on `>= 500`.
3. **Forgetting TTL expiration:** Without `{ expiresAt: 1 }, { expireAfterSeconds: 0 }`, the idempotency collection grows forever.

---

## 10-Minute No-AI Drill

Write a `supertest` integration test that sends `POST /api/v1/wallets/deposit` twice with the same `Idempotency-Key: deposit-001` and asserts that the second response has `Idempotent-Replayed: true` and the wallet balance only increased **once**.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
it('replays deposit response on duplicate Idempotency-Key without double-crediting', async () => {
  const token = await registerAndFund('idem-dep@example.com', 0);

  const first = await request(app)
    .post('/api/v1/wallets/deposit')
    .set('Authorization', `Bearer ${token}`)
    .set('Idempotency-Key', 'deposit-001')
    .send({ amount: 100 });

  const retry = await request(app)
    .post('/api/v1/wallets/deposit')
    .set('Authorization', `Bearer ${token}`)
    .set('Idempotency-Key', 'deposit-001')
    .send({ amount: 100 });

  expect(first.status).toBe(200);
  expect(retry.status).toBe(200);
  expect(retry.headers['idempotent-replayed']).toBe('true');

  const wallet = await request(app)
    .get('/api/v1/wallets/me')
    .set('Authorization', `Bearer ${token}`);
  expect(wallet.body.data.balance).toBe(100);
});
```

**Why this works:**
- Verifies both the HTTP contract (`Idempotent-Replayed: true`) and the persisted database state (`balance === 100`, not `200`).
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 11. Race Conditions & Concurrency](./11-race-conditions-concurrency.md) | [↑ Track Index](../README.md) | [13. Clean Code & SOLID Principles →](./13-clean-code-solid.md) |
