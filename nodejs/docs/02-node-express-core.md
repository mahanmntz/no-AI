# 02. Node.js & Express.js Core

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Step%2001-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-9%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Node.js%20%7C%20Express%20%7C%20Event%20Loop-7C3AED?style=flat-square)

---

## The Mental Model

Picture an **air-traffic controller** (Node's single-threaded Event Loop) directing dozens of planes (HTTP requests) while ground crews (libuv, OS sockets, MongoDB) do the heavy physical work. The controller never carries luggage—they hand off I/O work and immediately switch to the next plane. The moment you run heavy synchronous CPU work on the main thread, every plane in the sky freezes.

**Express.js** is a linear **checkpoint pipeline**. A request enters at the top (`express.json`), passes through routers and middleware, and if any step calls `next(err)`, Express skips all normal handlers and drops straight into the 4-argument `errorHandler` at the bottom.

---

## No-AI Survival Kit

### Official Documentation
- [Node.js — The Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Express.js — Using Middleware](https://expressjs.com/en/guide/using-middleware.html)
- [Express.js — Routing](https://expressjs.com/en/guide/routing.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:expressjs.com using middleware`
- `express separate app.ts and server.ts supertest`
- `nodejs graceful shutdown sigterm express server.close`
- `express.json payload size limit`

---

## Core Pattern

Always split **`app.ts`** (pure Express wiring, no network port) from **`server.ts`** (connects DB + calls `app.listen()` + handles `SIGINT`/`SIGTERM`). This lets `supertest` boot your app directly in memory.

```ts
const shutdown = async (signal: string) => {
  console.log(`Received ${signal}. Closing HTTP server...`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
};
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
```

---

## Building the Project — Step 02

Building on the strict TypeScript config from Step 01, we create our typed environment loader (`env.ts`), our testable Express factory (`app.ts`), and our process entrypoint (`server.ts`).

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/app.ts`](../projects/01-booking-wallet-api/src/app.ts)

```ts
import express, { Express } from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { apiRouter } from './routes';

// [Step 02: Node & Express Core] Separate app factory from server.listen() for testability
export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: '100kb' }));

  // [Step 03: REST API Design] Mount versioned API routes under /api/v1
  app.use('/api/v1', apiRouter);

  // [Step 07: Validation & Error Handling] Register 404 & global error handler LAST
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
```

![NEW FILE](https://img.shields.io/badge/NEW%20FILE-10B981?style=flat-square) [`nodejs/projects/01-booking-wallet-api/src/server.ts`](../projects/01-booking-wallet-api/src/server.ts)

```ts
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';

// [Step 02: Node & Express Core] Boot DB, start HTTP listener, and handle graceful shutdown
async function startServer(): Promise<void> {
  await connectDatabase(env.mongoUri);

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Booking & Wallet API running on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
```

---

## Live Coding Gotchas

1. **Calling `app.listen()` inside `app.ts`:** Importing `app` in integration tests will bind a real port and crash parallel test runs with `EADDRINUSE`.
2. **Mounting `errorHandler` before routes:** Express executes middleware in registration order. Error handlers must always come **last**.
3. **Omitting `limit` on `express.json()`:** Leaving body parsing unbounded exposes your API to memory exhaustion from giant JSON payloads.

---

## 10-Minute No-AI Drill

Write an Express middleware `requestTimingMiddleware` that records `Date.now()` when a request arrives, listens for `res.on('finish', ...)`, and logs `METHOD PATH STATUS - Xms` without blocking the request.

<details>
<summary>Click to reveal solution & breakdown</summary>

```ts
import { NextFunction, Request, Response } from 'express';

export function requestTimingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${durationMs}ms`);
  });

  next();
}
```

**Why this works:**
- Calling `next()` immediately keeps the middleware non-blocking.
- `res.on('finish', ...)` fires after the response headers and body have been flushed, so `res.statusCode` is the final status (including `4xx`/`5xx` from error middleware).
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 01. JavaScript & TypeScript Essentials](./01-js-ts-essentials.md) | [↑ Track Index](../README.md) | [03. REST API Design & Implementation →](./03-rest-api-design.md) |
