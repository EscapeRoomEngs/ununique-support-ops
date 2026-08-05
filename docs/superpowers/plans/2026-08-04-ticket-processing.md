# Ticket Processing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add confirmed local ticket processing—status, assignee, and reply updates—to the detail screen and synchronize the result across the app.

**Architecture:** `App` owns the editable ticket collection. `TicketDetailPage` owns only draft form and dialog state, emitting a typed update payload after explicit confirmation. The app applies the payload, appends history, and passes the same tickets collection into dashboard, list, and detail.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4, `@escaperoomengs/ununique-design-system-web`, Vitest, Testing Library, jest-axe.

## Global Constraints

- Use package-root design-system imports only; do not add dependencies or deep imports.
- Keep all data local and typed; do not add server, DB, auth, or real-time behavior.
- Use `Dropdown`, `TextField`, `Button`, and `Dialog`, not local replacements.
- Every interaction uses `userEvent`; run lint, all tests, build, and axe coverage before handoff.

---

### Task 1: Define and test the ticket-update reducer

**Files:**
- Create: `src/features/tickets/ticketProcessingState.ts`
- Create: `src/features/tickets/ticketProcessingState.test.ts`
- Modify: `src/features/tickets/types.ts`

**Interfaces:**
- Produces: `TicketUpdate` and `applyTicketUpdate(ticket, update, updatedAt): Ticket`.

- [ ] Write a failing test that changes `TKT-1001` to `in_progress`, assigns `minsu`, adds reply text, and expects updated fields plus new history records.
- [ ] Run `npm run test -- src/features/tickets/ticketProcessingState.test.ts`; expect import failure.
- [ ] Implement the pure reducer. It only adds status/assignee history when changed and reply history when the trimmed reply is non-empty.
- [ ] Run the focused test; expect pass.
- [ ] Commit: `feat: add ticket processing state`.

### Task 2: Add draft processing controls and confirmation dialog

**Files:**
- Modify: `src/features/tickets/TicketDetailPage.tsx`
- Modify: `src/features/tickets/TicketDetailPage.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: a `Ticket`, assignees, `TicketUpdate`, and `onTicketUpdate(update): void`.
- Produces: draft status, assignee, reply form and an explicit confirmation dialog.

- [ ] Write failing user tests proving that a draft change does not alter displayed state until `저장` is selected in `티켓 변경사항을 저장할까요?`.
- [ ] Run the focused detail test; expect missing controls/dialog behavior.
- [ ] Implement `Dropdown` controls, labeled `TextField`, disabled no-change save, change summary, and design-system `Dialog` with `취소` and `저장` actions.
- [ ] Add cancellation, reply-history, success-status, and detail axe tests.
- [ ] Run focused detail tests; expect pass.
- [ ] Commit: `feat: add confirmed ticket processing`.

### Task 3: Synchronize ticket updates through `App`

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/app/App.test.tsx`
- Modify: `src/features/dashboard/DashboardPage.tsx`
- Modify: `src/features/tickets/TicketListPage.tsx`

**Interfaces:**
- `App` passes its ticket collection to every screen and replaces the changed ticket by ID using `applyTicketUpdate`.

- [ ] Write a failing app test that confirms an updated title/status appears after confirmation and remains visible after returning to the ticket list.
- [ ] Run `npm run test -- src/app/App.test.tsx`; expect failure because app uses fixture directly.
- [ ] Move collection ownership to `App`; pass tickets as props, apply confirmed update, and preserve existing navigation behavior.
- [ ] Run app, dashboard, and list focused tests; expect pass.
- [ ] Commit: `feat: sync ticket processing updates`.

### Task 4: Verify and publish the existing draft PR

**Files:**
- Modify only tests or `docs/design-system-feedback.md` if a verified gap exists.

- [ ] Run `npm run lint`, `npm run test`, and `npm run build`.
- [ ] Inspect staged diff and commit verification changes if present.
- [ ] Push `feature/ticket-list`; confirm draft PR #1 includes the new commits.
