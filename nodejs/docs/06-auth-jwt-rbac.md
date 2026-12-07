# 06. Authentication, JWT & RBAC

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2005-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-JWT%20%7C%20bcrypt%20%7C%20RBAC-7C3AED?style=flat-square)

---

## The Mental Model

Think of a **concert venue**:
- **Password Hashing (`bcrypt`)** is a one-way paper shredder with a unique salt—even if someone steals the database, they cannot reconstruct user passwords.
- **Authentication (`requireAuth` + JWT)** is the gate check that verifies your **tamper-proof wristband** (`Authorization: Bearer <token>`) using the server's HMAC secret, without hitting the database on every request.
- **Authorization / RBAC (`requireRole`)** is the backstage bouncer checking the **color** of your wristband (`user` vs `admin`).

---

## No-AI Survival Kit

### Official Documentation
- [jsonwebtoken (npm)](https://www.npmjs.com/package/jsonwebtoken)
- [bcryptjs (npm)](https://www.npmjs.com/package/bcryptjs)
- [JWT.io Introduction](https://jwt.io/introduction)

### Exact Google Search Queries (Mid-Live-Coding)
- `jsonwebtoken sign verify typescript SignOptions`
- `bcryptjs hash compare async typescript`
- `express requireRole rbac middleware`
- `http 401 unauthorized vs 403 forbidden`

---

## Core Pattern

```ts
// Always validate the decoded payload shape before attaching to req.user
export function verifyAccessToken(token: string): AuthUser {
  const decoded = jwt.verify(token, env.jwtSecret);
  if (typeof decoded === 'string' || !decoded.userId || !decoded.email || !decoded.role) {
    throw new Error('Invalid token payload');
  }
  return {
    userId: String(decoded.userId),
    email: String(decoded.email),
    role: decoded.role === 'admin' ? 'admin' : 'user',
  };
}
```

---

## Building the Project — Step 06

Plugging into `Express.Request.user` from Step 01 and `AppError` (Step 07), we build `password.ts`, `jwt.ts`, and `auth.middleware.ts` to protect `/api/v1/wallets` and `/api/v1/bookings`.

![UPDATE](https://img.shields.io/badge/UPDATE-F59E0B?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../types/api';
import { AppError } from '../utils/appError';
import { verifyAccessToken } from '../utils/jwt';

// [Step 06: Auth & RBAC] Verify Bearer JWT and attach req.user
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Missing or invalid Authorization header', 401, 'UNAUTHORIZED'));
  }

  const token = header.slice('Bearer '.length).trim();
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch {
    return next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }

    return next();
  };
}
```

---

## Live Coding Gotchas

1. **Returning `401` instead of `403` for RBAC:** `401` means *"unauthenticated"*; `403` means *"authenticated, but your role/ownership does not permit this action."*
2. **Storing secrets in the JWT payload:** JWTs are Base64URL-encoded, **not encrypted**. Anyone can decode the payload—only include `userId`, `email`, and `role`.
3. **User enumeration on login:** Return the exact same `401 Invalid email or password` whether the email is missing or the password fails `bcrypt.compare`.

---

## 10-Minute No-AI Drill

Write a middleware `requireSelfOrAdmin(paramKey: string)` that allows the request if `req.user.userId === req.params[paramKey]` OR `req.user.role === 'admin'`, otherwise forwards `403 FORBIDDEN`.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/appError';

export function requireSelfOrAdmin(paramKey: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    const targetId = req.params[paramKey];
    if (req.user.role === 'admin' || req.user.userId === targetId) {
      return next();
    }

    return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
  };
}
```

**Why this works:**
- Checking `!req.user` first fails closed if someone forgets to mount `requireAuth` before this middleware.
- Returning `next(new AppError(...))` delegates formatting to the centralized error handler.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 05. MongoDB & Mongoose](./05-mongodb-mongoose.md) | [↑ Track Index](../README.md) | [07. Validation & Error Handling →](./07-validation-error-handling.md) |
