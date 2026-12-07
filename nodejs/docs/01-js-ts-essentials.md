# 01. JavaScript & TypeScript Essentials

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Basic%20JS-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-TypeScript%20%7C%20Generics%20%7C%20Strict%20Mode-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

JavaScript is like cooking without measuring cups — fast to start, but easy to accidentally put salt instead of sugar. **TypeScript** adds labels to every jar before you start cooking. If you try to pass a `string` where a `number` is expected, TypeScript catches the mistake **before** your server even starts.

- **`interface` vs `type`**: Use `interface` for object shapes (like a `User` or `ApiSuccessResponse`). Use `type` for unions (`'user' | 'admin'`) and combinations.
- **Generics (`<T>`)**: A placeholder for a type — like a labeled box that can hold any item (`ApiSuccessResponse<Booking>` or `ApiSuccessResponse<Wallet>`).
- **Type Narrowing**: Checking a variable's type at runtime (`if (typeof x === 'string')` or `if (err instanceof AppError)`) so TypeScript knows what properties are safe to use.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [TypeScript Handbook — Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- [TypeScript Handbook — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Handbook — Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
- [TSConfig Reference](https://www.typescriptlang.org/tsconfig)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:typescriptlang.org interface vs type`
- `typescript generic response wrapper example`
- `typescript narrow unknown error in catch block`
- `typescript extend express request user property`

---

## 3. Clean, Copy-Ready Pattern

```ts
export type UserRole = 'user' | 'admin';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: { code: string; message: string };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// Type narrowing in a catch block (never use `catch (err: any)`)
export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return 'Unknown error';
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/tsconfig.json`](../project/tsconfig.json): Enables `strict: true`, `noImplicitAny`, `strictNullChecks`, and `noUnusedLocals` so bugs are caught at compile time.
- [`nodejs/project/src/types/api.ts`](../project/src/types/api.ts): Defines `UserRole`, `AuthUser`, `PaginationMeta`, and the generic `ApiResponse<T>` envelope used by every controller.
- [`nodejs/project/src/types/express.d.ts`](../project/src/types/express.d.ts): Uses TypeScript module augmentation to safely attach `req.user?: AuthUser` to Express's `Request` type.

---

## 5. Live Coding Gotchas

1. **Using `any` to silence compiler errors:** Interviewers notice immediately. Use `unknown` for external/untrusted data (like `catch (err: unknown)`) and narrow it.
2. **Forgetting `strictNullChecks`:** Without strict mode, `findById()` returning `null` won't warn you until it crashes with `Cannot read properties of null` in production.
3. **Confusing compile-time types with runtime validation:** TypeScript types disappear when compiled to JavaScript. Always validate incoming `req.body` at runtime (see [Guide 07](./07-validation-error-handling.md)).

---

## 6. 10-Minute No-AI Drill

Create a small `.ts` file from scratch and write:
1. A discriminated union `type Result<T> = { ok: true; value: T } | { ok: false; error: string }`.
2. A function `parsePositiveAmount(input: unknown): Result<number>` that narrows `input`, checks it is a finite number `> 0`, and returns `{ ok: true, value }` or `{ ok: false, error }`.
3. Run `npx tsc --noEmit` to verify zero errors.
