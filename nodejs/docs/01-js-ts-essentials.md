# 01. JavaScript & TypeScript Essentials

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Basic%20JS-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-10%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-TypeScript%20%7C%20Generics%20%7C%20Narrowing-7C3AED?style=flat-square)

---

## The Mental Model

Think of TypeScript as an **aircraft pre-flight checklist**, not a runtime seatbelt. Every check happens *before* takeoff (`tsc --noEmit`). Once the code compiles to JavaScript, all types vanish—so TypeScript prevents structural bugs (wrong property names, missing `null` checks, mismatched return shapes) while runtime validation (Step 07) guards untrusted network payloads.

Three primitives cover 90% of backend TypeScript:
- **Discriminated Unions (`type`)**: A shared literal tag (`success: true` vs `success: false`) lets the compiler prove which fields exist in each branch.
- **Generics (`<T>`)**: Parameterized contracts—like a shipping container (`ApiSuccessResponse<T>`) that preserves the exact type of whatever payload you put inside.
- **Type Narrowing (`unknown` -> concrete type)**: Treating every external value (errors, JSON, JWT payloads) as `unknown` until you prove its shape with `typeof`, `instanceof`, or `'key' in obj`.

---

## No-AI Survival Kit

### Official Documentation
- [TypeScript Handbook — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Handbook — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TypeScript — Declaration Merging / Module Augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation)
- [TSConfig Reference](https://www.typescriptlang.org/tsconfig)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:typescriptlang.org discriminated union narrowing`
- `typescript module augmentation express Request user`
- `typescript narrow unknown error catch block`
- `tsconfig strict mode recommended backend flags`

---

## Core Pattern

```ts
// Discriminated union + generic contract
export type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

// Safe narrowing on unknown errors (never use `catch (err: any)`)
export function toErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'Unexpected error';
}
```

---

## Building the Project — Step 01

We start the Booking & Wallet API by locking down strict compiler rules in [`nodejs/projects/01-booking-wallet-api/tsconfig.json`](../projects/01-booking-wallet-api/tsconfig.json) and defining our shared HTTP response envelope and Express `Request` augmentation. Every controller and middleware in Steps 02–15 will import these contracts.

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/models.ts`](../projects/01-booking-wallet-api/src/models.ts)

```ts
// [Step 01: JS & TS Essentials] Discriminated union & generic API response types
export type UserRole = 'user' | 'admin';

export interface AuthUser {
  userId: string;
  email: string;
  role: UserRole;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
```

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/middleware.ts`](../projects/01-booking-wallet-api/src/middleware.ts)

```ts
// [Step 01: JS & TS Essentials] Module augmentation to attach req.user safely
import { AuthUser } from './api';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
```

---

## Live Coding Gotchas

1. **Reaching for `any` under time pressure:** `any` disables type checking for every downstream caller. Use `unknown` and write a 2-line type guard instead.
2. **Forgetting `export {};` in `.d.ts` module augmentation:** Without at least one `import` or `export`, TypeScript treats the file as a global script instead of a module, breaking `declare global`.
3. **Trusting `as MyType` on `req.body`:** Type assertions do zero runtime checking—they only lie to the compiler. Always pair them with Zod (Step 07).

---

## 10-Minute No-AI Drill

Write a generic function `parsePositiveNumber(input: unknown): { ok: true; value: number } | { ok: false; error: string }` that accepts either a `number` or numeric `string`, rejects `NaN`, `Infinity`, and values `<= 0`, and returns a discriminated union.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
type ParseResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

export function parsePositiveNumber(input: unknown): ParseResult {
  const num =
    typeof input === 'number'
      ? input
      : typeof input === 'string' && input.trim() !== ''
        ? Number(input)
        : NaN;

  if (!Number.isFinite(num) || num <= 0) {
    return { ok: false, error: 'Value must be a finite number greater than 0' };
  }

  return { ok: true, value: num };
}
```

**Why this works:**
- Checking `input.trim() !== ''` avoids the classic JS trap where `Number("") === 0`.
- `Number.isFinite(num)` rejects `NaN`, `Infinity`, and `-Infinity` in one check.
- Callers who check `if (res.ok)` get automatic narrowing to `res.value: number`.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 00. Starting a New Project & Handling New Tasks (Playbook)](./00-project-playbook.md) | [↑ Track Index](../README.md) | [02. Node.js & Express.js Core →](./02-node-express-core.md) |
