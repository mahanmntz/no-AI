# 06. Authentication, JWT & RBAC

![Difficulty](https://img.shields.io/badge/Difficulty-Intermediate-F59E0B?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2005-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-JWT%20%7C%20bcrypt%20%7C%20RBAC-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

- **Authentication (Who are you?)**: Showing your ID at the concert gate and getting a **tamper-proof wristband (JWT)**. You show that wristband on every request (`Authorization: Bearer <token>`) so the server doesn't have to ask for your password again.
- **Password Hashing (`bcrypt`)**: Turning your password into a one-way scrambled fingerprint before saving it. Even if someone steals the database, they cannot read the original passwords.
- **Authorization / RBAC (What are you allowed to do?)**: Checking the color of your wristband (`user` vs `admin`). A `user` wristband lets you see *your* bookings; an `admin` wristband lets you enter the backstage VIP area (`GET /api/v1/bookings/all`).

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [jsonwebtoken (npm)](https://www.npmjs.com/package/jsonwebtoken)
- [bcryptjs (npm)](https://www.npmjs.com/package/bcryptjs)
- [JWT.io Introduction](https://jwt.io/introduction)

### Exact Google Search Queries (Mid-Live-Coding)
- `jsonwebtoken sign verify typescript example`
- `bcryptjs hash compare async example`
- `express requireRole rbac middleware typescript`
- `http 401 vs 403 difference`

---

## 3. Clean, Copy-Ready Pattern

```ts
import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../types/api';
import { AppError } from '../utils/appError';
import { verifyAccessToken } from '../utils/jwt';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Missing Authorization header', 401, 'UNAUTHORIZED'));
  }

  try {
    req.user = verifyAccessToken(header.slice(7).trim());
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }
    next();
  };
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/utils/password.ts`](../project/src/utils/password.ts): `hashPassword` and `comparePassword` using `bcryptjs`.
- [`nodejs/project/src/utils/jwt.ts`](../project/src/utils/jwt.ts): `signAccessToken` and `verifyAccessToken`.
- [`nodejs/project/src/middlewares/auth.middleware.ts`](../project/src/middlewares/auth.middleware.ts): `requireAuth` and `requireRole('admin')`.
- [`nodejs/project/src/routes/booking.routes.ts`](../project/src/routes/booking.routes.ts): Applies `requireAuth` to all booking routes and `requireRole('admin')` to `GET /api/v1/bookings/all`.

---

## 5. Live Coding Gotchas

1. **Returning `401` instead of `403` for RBAC:** `401 Unauthorized` means *"I don't know who you are."* `403 Forbidden` means *"I know who you are, but your role/ownership does not allow this."*
2. **Putting secrets or passwords inside the JWT payload:** JWTs are Base64-encoded, **not encrypted** — anyone can decode them. Only store non-sensitive claims (`userId`, `email`, `role`).
3. **Revealing whether an email exists on login:** Always return the same generic message (`Invalid email or password`) whether the email is missing or the password is wrong.

---

## 6. 10-Minute No-AI Drill

Add a `requireSelfOrAdmin(paramName: string)` middleware that allows a request only if `req.user.userId === req.params[paramName]` OR `req.user.role === 'admin'`, otherwise calls `next(new AppError('Forbidden', 403, 'FORBIDDEN'))`.
