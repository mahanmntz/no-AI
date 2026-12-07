# 02. Node.js & Express.js Core

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Guide%2001-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-8%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Node.js%20%7C%20Express%20%7C%20Event%20Loop-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

Imagine a restaurant with **one fast waiter** (Node's single-threaded Event Loop) and a **kitchen** (database, file system, network). The waiter takes Table 1's order, hands it to the kitchen, and immediately walks to Table 2 instead of standing idle. When the kitchen rings the bell, the waiter delivers the food. That is why Node.js handles thousands of concurrent HTTP requests easily — as long as the waiter never blocks the floor with heavy CPU math.

**Express.js** is an assembly line of **middleware** functions. A request enters at the top (`express.json()`), passes through your routes, and if anything fails, drops straight into your error handler at the bottom.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Node.js Event Loop Explained](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Express.js — Using Middleware](https://expressjs.com/en/guide/using-middleware.html)
- [Express.js — Routing](https://expressjs.com/en/guide/routing.html)

### Exact Google Search Queries (Mid-Live-Coding)
- `site:expressjs.com using middleware`
- `express separate app.ts and server.ts supertest`
- `nodejs graceful shutdown sigterm express`
- `express json body size limit`

---

## 3. Clean, Copy-Ready Pattern

Always separate **`app.ts`** (builds the Express app) from **`server.ts`** (connects DB and calls `app.listen()`). This lets integration tests import `createApp()` without opening a real network port.

```ts
// app.ts
import express, { Express } from 'express';

export function createApp(): Express {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({ success: true, data: { status: 'ok' } });
  });
  return app;
}
```

---

## 4. How It Connects to the Mini-Project

- [`nodejs/project/src/config/env.ts`](../project/src/config/env.ts): Loads `.env` once and exports a typed `env` object.
- [`nodejs/project/src/app.ts`](../project/src/app.ts): Configures `express.json()`, mounts `/api/v1`, and registers `notFoundHandler` and `errorHandler` last.
- [`nodejs/project/src/server.ts`](../project/src/server.ts): Connects to MongoDB, starts `app.listen(env.port)`, and handles `SIGINT`/`SIGTERM` graceful shutdown.

---

## 5. Live Coding Gotchas

1. **Calling `app.listen()` inside `app.ts`:** Breaks `supertest` integration tests and causes `EADDRINUSE` port conflicts.
2. **Wrong middleware order:** Registering `errorHandler` *before* your routes means route errors will never reach it. Error middleware must always be registered **last**.
3. **Forgetting `express.json()`:** Without it, `req.body` is `undefined` on every `POST`/`PATCH` request.

---

## 6. 10-Minute No-AI Drill

Write a tiny Express app with:
1. A request-logger middleware that logs `METHOD PATH - durationMs` when `res.on('finish', ...)` fires.
2. A `/health` route.
3. A 404 fallback middleware for unknown routes.
