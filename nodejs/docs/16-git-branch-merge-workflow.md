# 16. Git Branching & Merge Workflow

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Basic%20Git-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-7%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Git%20%7C%20Conventional%20Commits%20%7C%20PR%20Review-7C3AED?style=flat-square)

---

## The Mental Model

Think of `main` as **production air-traffic control**—always green, always deployable. Every feature or bugfix lives on its own short-lived branch (`feat/wallet-transfer`, `fix/cancel-race`), uses **Conventional Commits** (`feat:`, `fix:`, `test:`, `refactor:`) so `git log` reads like a clean changelog, and only merges back after passing typecheck, tests, and a self-review.

---

## No-AI Survival Kit

### Official Documentation
- [Pro Git Book — Branching & Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)

### Exact Google Search Queries (Mid-Live-Coding)
- `git rebase origin/main resolve conflict continue`
- `git push force-with-lease vs force`
- `conventional commits cheat sheet feat fix chore`

---

## Core Pattern

```bash
# 1. Branch from an up-to-date main
git checkout main && git pull origin main
git checkout -b feat/booking-idempotency

# 2. Commit small, focused changes
git add src/middleware.ts
git commit -m "feat(idempotency): replay cached responses on duplicate Idempotency-Key"

# 3. Sync with latest main before opening PR
git fetch origin
git rebase origin/main   # Resolve conflicts if any -> git add <file> -> git rebase --continue

# 4. Push safely
git push -u origin feat/booking-idempotency
```

---

## Building the Project — Step 16

Before opening any PR on [`nodejs/projects/01-booking-wallet-api/`](../projects/01-booking-wallet-api/README.md), run both local quality gates:

```bash
cd nodejs/projects/01-booking-wallet-api
npx tsc --noEmit
npm test
```

### PR Self-Review Checklist
- [ ] `npx tsc --noEmit` passes with **0 errors**.
- [ ] `npm test` passes (all unit & integration suites).
- [ ] No `.env`, secrets, debug `console.log`, or `TODO` stubs in `git diff`.
- [ ] Every new route has Zod validation, proper HTTP status codes, and automated tests.

---

## Live Coding Gotchas

1. **Committing directly to `main`:** Always cut a feature branch first.
2. **Using `git push --force` instead of `--force-with-lease`:** `--force` blindly overwrites a teammate's commits; `--force-with-lease` refuses if the remote branch moved.
3. **Leaving merge conflict markers (`<<<<<<<`) in a file:** Always run `npx tsc --noEmit && npm test` after resolving a conflict before committing.

---

## 10-Minute No-AI Drill

You are on branch `feat/wallet-transfer` and `origin/main` has 2 new commits that touched `src/routes/wallet.routes.ts`. Write the exact sequence of Git commands to rebase your branch onto `origin/main`, resolve a conflict in `wallet.routes.ts`, verify tests, and safely update your remote PR branch.

<details>
<summary>Click to reveal solution & breakdown</summary>

```bash
git fetch origin
git rebase origin/main

# 1. Open src/routes/wallet.routes.ts, keep both routes, remove <<<<<<< / ======= / >>>>>>> markers
# 2. Stage the resolved file and continue the rebase
git add src/routes/wallet.routes.ts
git rebase --continue

# 3. Verify everything compiles and passes tests
cd nodejs/projects/01-booking-wallet-api && npx tsc --noEmit && npm test

# 4. Safely update the remote feature branch after history rewrite
git push --force-with-lease
```

**Why this works:**
- `git fetch origin && git rebase origin/main` replays your commits cleanly on top of the latest `main` without noisy merge commits.
- `git push --force-with-lease` updates the rebased PR branch while protecting against overwriting anyone else's pushes.
</details>

---

<!-- nav -->
| Previous | Index | Next |
| :--- | :---: | ---: |
| [← 15. Unit & Integration Testing](./15-unit-integration-testing.md) | [↑ Track Index](../README.md) |  |
