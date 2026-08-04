# Ticket Detail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the selected-ticket placeholder with an accessible detail screen backed by the shared typed local ticket fixture.

**Architecture:** Extend the existing `Ticket` domain model with detail data, keeping list, dashboard, and detail views on one local source of truth. `TicketDetailPage` finds a ticket by ID using a pure feature helper and reports ready, loading, error, and unknown-ticket states; `App` supplies navigation callbacks.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4, `@escaperoomengs/ununique-design-system-web`, Vitest, Testing Library, jest-axe.

## Global Constraints

- Import the design system only from `@escaperoomengs/ununique-design-system-web` and its documented stylesheet; never import package internals.
- Do not add dependencies beyond the stack specified in `AGENTS.md` without explicit user approval.
- Use typed local mock data; do not add server, database, auth, file-upload, or real-time behavior.
- Do not reimplement design-system controls or add arbitrary hex values, inline styles, or a generic wrapper UI library.
- Every interactive behavior uses Testing Library `userEvent`; cover important screens and interactions with jest-axe.
- Run `npm run lint`, `npm run test`, and `npm run build` before handoff.

---

## File Structure

- `src/features/tickets/types.ts`: Add customer-detail and processing-history domain types to `Ticket`.
- `src/features/tickets/mockTickets.ts`: Populate every typed ticket with inquiry, customer, and history data.
- `src/features/tickets/ticketDetailState.ts`: Provide one pure ticket lookup helper.
- `src/features/tickets/ticketDetailState.test.ts`: Test successful and unknown-ID lookup behavior.
- `src/features/tickets/TicketDetailPage.tsx`: Render ticket detail and deterministic operational states.
- `src/features/tickets/TicketDetailPage.test.tsx`: Test rendered detail, back action, state feedback, and accessibility.
- `src/app/App.tsx`: Replace the detail placeholder with `TicketDetailPage`.
- `src/app/App.test.tsx`: Verify the real app opens the detail view and returns to the list.
- `src/styles/app.css`: Add only ticket-detail composition styles using design-system tokens.

### Task 1: Extend the ticket fixture and add detail lookup

**Files:**
- Modify: `src/features/tickets/types.ts`
- Modify: `src/features/tickets/mockTickets.ts`
- Create: `src/features/tickets/ticketDetailState.ts`
- Create: `src/features/tickets/ticketDetailState.test.ts`

**Interfaces:**
- Produces: `Customer`, `TicketHistoryItem`, enriched `Ticket`, and `findTicketById(tickets: Ticket[], ticketId: string): Ticket | undefined`.
- Consumes: the existing `tickets` fixture and existing `Ticket` fields used by list and dashboard.

- [ ] **Step 1: Write failing detail lookup tests**

```ts
import { tickets } from "./mockTickets";
import { findTicketById } from "./ticketDetailState";

it("returns the inquiry detail for a known ticket ID", () => {
  expect(findTicketById(tickets, "TKT-1001")).toMatchObject({
    customer: { organizationName: "주식회사 유니크" },
    message: expect.any(String),
    history: expect.arrayContaining([expect.objectContaining({ actorName: expect.any(String) })]),
  });
});

it("returns undefined for an unknown ticket ID", () => {
  expect(findTicketById(tickets, "TKT-9999")).toBeUndefined();
});
```

- [ ] **Step 2: Run the lookup test to verify it fails**

Run: `npm run test -- src/features/tickets/ticketDetailState.test.ts`

Expected: FAIL because the detail helper and enriched fixture fields are absent.

- [ ] **Step 3: Add typed detail data and the minimal lookup helper**

```ts
export interface Customer {
  organizationName: string;
  contactName: string;
  email: string;
  planName: string;
}

export interface TicketHistoryItem {
  id: string;
  message: string;
  actorName: string;
  createdAt: string;
}

export function findTicketById(tickets: Ticket[], ticketId: string) {
  return tickets.find((ticket) => ticket.id === ticketId);
}
```

Add a non-empty `message`, `customer`, and at least one ordered `history` item to every existing fixture. Keep existing field values intact so ticket list and dashboard behaviors do not change.

- [ ] **Step 4: Run the detail lookup test to verify it passes**

Run: `npm run test -- src/features/tickets/ticketDetailState.test.ts`

Expected: PASS with both known and unknown ticket lookup cases green.

- [ ] **Step 5: Commit ticket detail data**

```bash
git add src/features/tickets/types.ts src/features/tickets/mockTickets.ts src/features/tickets/ticketDetailState.ts src/features/tickets/ticketDetailState.test.ts
git commit -m "feat: add ticket detail data"
```

### Task 2: Implement the standalone ticket-detail screen

**Files:**
- Create: `src/features/tickets/TicketDetailPage.tsx`
- Create: `src/features/tickets/TicketDetailPage.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: `findTicketById`, `tickets`, `assignees`, and `ticketStatusLabels`.
- Produces: `TicketDetailPage({ ticketId, onBackToList, initialLoadState? })`, where `initialLoadState` is `"ready" | "loading" | "error"`.

- [ ] **Step 1: Write a failing ticket-detail rendering test**

```tsx
import { render, screen } from "@testing-library/react";
import { TicketDetailPage } from "./TicketDetailPage";

it("renders the inquiry, customer, and processing history", () => {
  render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />);

  expect(screen.getByRole("heading", { name: "결제 내역 확인 요청" })).toBeVisible();
  expect(screen.getByText("결제 내역을 확인하고 싶습니다.")).toBeVisible();
  expect(screen.getByText("주식회사 유니크")).toBeVisible();
  expect(screen.getByRole("heading", { name: "처리 이력" })).toBeVisible();
});
```

- [ ] **Step 2: Run the detail test to verify it fails**

Run: `npm run test -- src/features/tickets/TicketDetailPage.test.tsx`

Expected: FAIL because the detail page does not exist.

- [ ] **Step 3: Render the ready detail view with semantic sections**

Use package-root `Button`, `Container`, `Body`, and `Heading`. Render the subject as the page heading and ticket ID in nearby text. Use labeled sections for `문의 내용` and `고객 정보`. Render organization, contact, email, and plan as a semantic description list. Render history as an ordered list whose entries include the event, actor, and a Korean-formatted timestamp. The named return button calls `onBackToList`.

- [ ] **Step 4: Add operational-state and return-action tests**

```tsx
it("returns to the ticket list when the return action is selected", async () => {
  const onBackToList = vi.fn();
  const user = userEvent.setup();
  render(<TicketDetailPage ticketId="TKT-1001" onBackToList={onBackToList} />);

  await user.click(screen.getByRole("button", { name: "티켓 목록으로 돌아가기" }));
  expect(onBackToList).toHaveBeenCalledOnce();
});

it("explains an unknown ticket ID", () => {
  render(<TicketDetailPage ticketId="TKT-9999" onBackToList={() => undefined} />);
  expect(screen.getByRole("status")).toHaveTextContent("티켓을 찾을 수 없습니다");
});
```

Also add loading-state and error/retry tests. The error retry must show the known ticket without a timer.

- [ ] **Step 5: Implement deterministic feedback states**

Render `role="status"` with `티켓을 불러오는 중입니다.` for loading, `티켓을 불러올 수 없습니다. 다시 시도해 주세요.` plus a `다시 시도` button for error, and `티켓을 찾을 수 없습니다.` for an unknown ID. All non-ready states retain the named return action where returning is possible.

- [ ] **Step 6: Run detail tests to verify they pass**

Run: `npm run test -- src/features/tickets/TicketDetailPage.test.tsx`

Expected: PASS with ready view, customer data, history, return, loading, error/retry, and unknown-ticket behavior.

- [ ] **Step 7: Commit ticket-detail screen**

```bash
git add src/features/tickets/TicketDetailPage.tsx src/features/tickets/TicketDetailPage.test.tsx src/styles/app.css
git commit -m "feat: add ticket detail screen"
```

### Task 3: Connect the real detail screen in the app

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/app/App.test.tsx`

**Interfaces:**
- Consumes: existing `openTicket(ticketId)` app callback and `TicketDetailPage` `onBackToList` callback.
- Produces: a real `ticket-detail` app screen with return navigation to `tickets`.

- [ ] **Step 1: Write a failing app-level detail navigation test**

```tsx
it("opens the real ticket detail and returns to the list", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
  expect(screen.getByText("결제 내역을 확인하고 싶습니다.")).toBeVisible();

  await user.click(screen.getByRole("button", { name: "티켓 목록으로 돌아가기" }));
  expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
});
```

- [ ] **Step 2: Run the app-level navigation test to verify it fails**

Run: `npm run test -- src/app/App.test.tsx`

Expected: FAIL because `App` still renders the selected-ticket placeholder.

- [ ] **Step 3: Replace the placeholder with `TicketDetailPage`**

Pass `screen.ticketId` to `TicketDetailPage`. Use `onBackToList={() => setScreen({ name: "tickets" })}`. Remove the placeholder-specific imports and markup; do not change dashboard or ticket-list navigation callbacks.

- [ ] **Step 4: Run the app-level detail navigation test to verify it passes**

Run: `npm run test -- src/app/App.test.tsx`

Expected: PASS; a selected dashboard ticket opens real detail content and the return action restores the list.

- [ ] **Step 5: Commit app detail integration**

```bash
git add src/app/App.tsx src/app/App.test.tsx
git commit -m "feat: open ticket detail from app"
```

### Task 4: Verify accessibility and all quality gates

**Files:**
- Modify: `src/features/tickets/TicketDetailPage.test.tsx`
- Create if needed: `docs/design-system-feedback.md`

**Interfaces:**
- Consumes: the ready `TicketDetailPage` with shared fixture data.
- Produces: accessibility evidence for the detail screen and documented package gaps only when verified.

- [ ] **Step 1: Add a ready-detail axe test**

```tsx
import { axe, toHaveNoViolations } from "jest-axe";

expect.extend(toHaveNoViolations);

it("has no detectable accessibility violations", async () => {
  const { container } = render(
    <TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />,
  );

  expect(await axe(container)).toHaveNoViolations();
});
```

- [ ] **Step 2: Run the detail accessibility test and fix concrete issues**

Run: `npm run test -- src/features/tickets/TicketDetailPage.test.tsx`

Expected: PASS, or a concrete axe failure that is fixed with semantic markup or a design-system API without suppressing rules.

- [ ] **Step 3: Record a verified design-system gap only when needed**

If a required ticket-detail pattern cannot be expressed using package-root components, create `docs/design-system-feedback.md` with the component, scenario, impact, and suggested API addition. Do not modify the package.

- [ ] **Step 4: Run every quality gate**

Run:

```bash
npm run lint
npm run test
npm run build
```

Expected: every command exits 0, with the detail interactions covered by `userEvent` and no detected axe violations.

- [ ] **Step 5: Commit verification changes**

```bash
git add src/features/tickets/TicketDetailPage.test.tsx docs/design-system-feedback.md
git commit -m "test: verify ticket detail accessibility"
```

Only include `docs/design-system-feedback.md` when a verified gap exists.
