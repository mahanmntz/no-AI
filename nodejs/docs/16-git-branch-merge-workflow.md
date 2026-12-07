# 16. Git Branching & Merge Workflow

![Difficulty](https://img.shields.io/badge/Difficulty-Beginner-10B981?style=flat-square)
![Prerequisites](https://img.shields.io/badge/Prerequisites-Basic%20Git-6B7280?style=flat-square)
![Reading Time](https://img.shields.io/badge/Est.%20Time-7%20min-2563EB?style=flat-square)
![Tags](https://img.shields.io/badge/Tags-Git%20%7C%20Conventional%20Commits%20%7C%20PR%20Review-7C3AED?style=flat-square)

---

## 1. Explain Like I'm 5 (ELI5)

Think of `main` as the **published book** in stores. You never scribble rough drafts directly inside the published book — you photocopy a chapter onto a **feature branch** (`feat/booking-idempotency`), write and test your changes there, and open a **Pull Request (PR)** so your team can review it before merging back into `main`.

**Conventional Commits** (`feat:`, `fix:`, `test:`, `refactor:`) are clear chapter titles so anyone reading `git log` immediately understands *why* a change was made.

---

## 2. How to Learn & Search Without AI

### Official Documentation
- [Pro Git Book — Branching & Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
- [Conventional Commits Specification](https://www.conventionalcommits.org/en/v1.0.0/)

### Exact Google Search Queries (Mid-Live-Coding)
- `git resolve merge conflict step by step`
- `git rebase main onto feature branch safely`
- `conventional commits examples feat fix refactor`

---

## 3. Clean, Copy-Ready Pattern

```bash
# 1. Start from an up-to-date main branch
git checkout main
git pull origin main

# 2. Create a descriptive feature branch
git checkout -b feat/wallet-idempotency

# 3. Make small, focused commits using Conventional Commits
git add src/middlewares/idempotency.middleware.ts
git commit -m "feat(idempotency): add Idempotency-Key middleware for booking and deposit routes"

# 4. Sync with latest main before opening a PR
git fetch origin
git rebase origin/main   # Resolve any conflicts, then: git rebase --continue

# 5. Push and open a Pull Request
git push -u origin feat/wallet-idempotency
```

---

## 4. How It Connects to the Mini-Project

When extending [`nodejs/project/`](../project/README.md) with a new feature (like wallet-to-wallet transfers), follow this exact branch + commit flow and run both verification gates before pushing:

```bash
cd nodejs/project
npx tsc --noEmit
npm test
```

---

## 5. Live Coding Gotchas

1. **Committing directly to `main`:** Always create a feature branch, even for small fixes.
2. **Panicking during a merge conflict:** Conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) are just plain text. Keep the right code, delete the markers, run `npm test`, then `git add` + `git rebase --continue` (or `git commit`).
3. **Force-pushing without `--force-with-lease`:** If you must update a rebased feature branch, always use `git push --force-with-lease` so you never accidentally overwrite a teammate's commits.

---

## 6. 10-Minute No-AI Drill

### PR Self-Review Checklist (Run Before Every PR)
- [ ] `npx tsc --noEmit` passes with 0 errors.
- [ ] `npm test` passes (unit + integration).
- [ ] No `.env`, secrets, `console.log` debug statements, or `TODO` stubs left in `git diff`.
- [ ] Every new endpoint has Zod validation, proper HTTP status codes, and at least one test.
- [ ] PR description explains **what** changed, **why**, and **how it was tested**.
