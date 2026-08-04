# Dashboard and Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an accessible application shell and dashboard that expose local ticket status counts and the actionable ticket queue.

**Architecture:** `App` owns a discriminated in-memory screen state and passes navigation callbacks to feature screens, avoiding a routing dependency. `features/dashboard` owns pure dashboard aggregation and dashboard rendering, consuming the typed ticket fixture through arguments and reusing root-level design-system components.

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

- `src/app/App.tsx`: Own the selected in-memory screen and compose the application shell with feature pages.
- `src/app/App.test.tsx`: Verify navigation between dashboard and ticket list, and dashboard accessibility in the assembled app.
- `src/shared/layout/AppShell.tsx`: Screen-specific application layout that renders `TabBar` navigation and child content.
- `src/shared/layout/AppShell.test.tsx`: Verify the shell navigation contract independently from feature pages.
- `src/features/dashboard/dashboardState.ts`: Pure functions that derive status counts and actionable queue tickets.
- `src/features/dashboard/dashboardState.test.ts`: Unit coverage for dashboard aggregation rules.
- `src/features/dashboard/DashboardPage.tsx`: Dashboard content, deterministic load states, retry, and queue navigation callback.
- `src/features/dashboard/DashboardPage.test.tsx`: User-visible dashboard state, queue, and accessibility tests.
- `src/features/tickets/TicketListPage.tsx`: Accept an optional callback that opens a ticket detail destination from each ticket subject.
- `src/styles/app.css`: Add only app-shell and dashboard composition styles using design-system tokens.

### Task 1: Add dashboard domain helpers

**Files:**
- Create: `src/features/dashboard/dashboardState.ts`
- Create: `src/features/dashboard/dashboardState.test.ts`

**Interfaces:**
- Consumes: `Ticket` and `TicketStatus` from `src/features/tickets/types.ts`.
- Produces: `getTicketStatusCounts(tickets: Ticket[]): Record<TicketStatus, number>` and `getPendingTickets(tickets: Ticket[]): Ticket[]`.

- [ ] **Step 1: Write failing aggregation tests**

```ts
import { tickets } from "../tickets/mockTickets";
import { getPendingTickets, getTicketStatusCounts } from "./dashboardState";

it("counts every ticket once by status", () => {
  expect(getTicketStatusCounts(tickets)).toEqual({
    new: 3,
    in_progress: 3,
    waiting_customer: 3,
    resolved: 3,
  });
});

it("returns only new and in-progress tickets for the queue", () => {
  expect(getPendingTickets(tickets).map(({ status }) => status))
    .toEqual(expect.arrayContaining(["new", "in_progress"]));
  expect(getPendingTickets(tickets)).toHaveLength(6);
});
```

- [ ] **Step 2: Run the unit test to verify it fails**

Run: `npm run test -- src/features/dashboard/dashboardState.test.ts`

Expected: FAIL because the dashboard helper module is absent.

- [ ] **Step 3: Implement pure aggregation**

```ts
const pendingStatuses = new Set<TicketStatus>(["new", "in_progress"]);

export function getTicketStatusCounts(tickets: Ticket[]): Record<TicketStatus, number> {
  return tickets.reduce<Record<TicketStatus, number>>(
    (counts, ticket) => ({ ...counts, [ticket.status]: counts[ticket.status] + 1 }),
    { new: 0, in_progress: 0, waiting_customer: 0, resolved: 0 },
  );
}

export function getPendingTickets(tickets: Ticket[]): Ticket[] {
  return tickets.filter((ticket) => pendingStatuses.has(ticket.status));
}
```

- [ ] **Step 4: Run the unit test to verify it passes**

Run: `npm run test -- src/features/dashboard/dashboardState.test.ts`

Expected: PASS with both aggregation cases green.

- [ ] **Step 5: Commit dashboard domain helpers**

```bash
git add src/features/dashboard/dashboardState.ts src/features/dashboard/dashboardState.test.ts
git commit -m "feat: add dashboard ticket state"
```

### Task 2: Create the app shell and in-memory navigation

**Files:**
- Create: `src/shared/layout/AppShell.tsx`
- Create: `src/shared/layout/AppShell.test.tsx`

**Interfaces:**
- Consumes: `TabBar` and `Container` from the design system package root; `onNavigate(screen: "dashboard" | "tickets"): void` from its caller.
- Produces: `AppShell({ activeScreen, onNavigate, children })`, where `activeScreen` is `"dashboard" | "tickets"`.

- [ ] **Step 1: Write a failing navigation test**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { AppShell } from "./AppShell";

function AppShellFixture() {
  const [screen, setScreen] = useState<"dashboard" | "tickets">("dashboard");

  return (
    <AppShell activeScreen={screen} onNavigate={setScreen}>
      <h1>{screen === "dashboard" ? "대시보드" : "티켓 목록"}</h1>
    </AppShell>
  );
}

it("switches from the dashboard to the ticket list", async () => {
  const user = userEvent.setup();
  render(<AppShellFixture />);

  expect(screen.getByRole("heading", { name: "대시보드" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "티켓 목록" }));
  expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
});
```

- [ ] **Step 2: Run the navigation test to verify it fails**

Run: `npm run test -- src/shared/layout/AppShell.test.tsx`

Expected: FAIL because the application shell does not exist.

- [ ] **Step 3: Implement the smallest app shell and screen state**

```tsx
export interface AppShellProps {
  activeScreen: "dashboard" | "tickets";
  onNavigate: (screen: "dashboard" | "tickets") => void;
  children: ReactNode;
}
```

Use the verified `TabBar` package API with `tabList`, `selected`, and `onSelect` to expose `대시보드` and `티켓 목록` as buttons. Keep the shell focused on application layout; it must not own ticket filtering or dashboard aggregation.

- [ ] **Step 4: Run the navigation test to verify it passes**

Run: `npm run test -- src/shared/layout/AppShell.test.tsx`

Expected: PASS; both tabs are keyboard-operable design-system controls.

- [ ] **Step 5: Commit the app shell**

```bash
git add src/shared/layout/AppShell.tsx src/shared/layout/AppShell.test.tsx
git commit -m "feat: add app navigation shell"
```

### Task 3: Build the dashboard screen and operational states

**Files:**
- Create: `src/features/dashboard/DashboardPage.tsx`
- Create: `src/features/dashboard/DashboardPage.test.tsx`
- Modify: `src/app/App.tsx`
- Create: `src/app/App.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: `tickets`, `assignees`, `getTicketStatusCounts`, `getPendingTickets`, and package-root `Body`, `Button`, `Container`, and `Heading`.
- Produces: `DashboardPage({ initialLoadState?: "ready" | "loading" | "error", onTicketOpen?: (ticketId: string) => void })`.

- [ ] **Step 1: Write failing dashboard interaction tests**

```tsx
it("shows the ticket count for each status", () => {
  render(<DashboardPage />);

  expect(screen.getByText("신규")).toBeVisible();
  expect(screen.getByText("3건")).toBeVisible();
  expect(screen.getAllByText("3건")).toHaveLength(4);
});

it("opens a pending ticket through the supplied callback", async () => {
  const onTicketOpen = vi.fn();
  const user = userEvent.setup();
  render(<DashboardPage onTicketOpen={onTicketOpen} />);

  await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
  expect(onTicketOpen).toHaveBeenCalledWith("TKT-1001");
});
```

- [ ] **Step 2: Run the dashboard test to verify it fails**

Run: `npm run test -- src/features/dashboard/DashboardPage.test.tsx`

Expected: FAIL because the dashboard page is absent.

- [ ] **Step 3: Implement status summaries and the processing queue**

Render four labeled `Container` compositions in the fixed status order. Render 신규 and 처리 중 tickets in a semantic queue table. Every ticket subject is a `Button` with the accessible name `<ticket ID> <subject> 열기`; it calls `onTicketOpen` when supplied. Reuse the ticket-list label mappings rather than defining conflicting status copy.

- [ ] **Step 4: Add deterministic operational-state tests**

```tsx
it("announces an error and retries the local dashboard view", async () => {
  const user = userEvent.setup();
  render(<DashboardPage initialLoadState="error" />);

  expect(screen.getByRole("status")).toHaveTextContent("대시보드를 불러올 수 없습니다");
  await user.click(screen.getByRole("button", { name: "다시 시도" }));
  expect(screen.getByRole("heading", { name: "대시보드" })).toBeVisible();
});
```

Also add tests for the loading status and an empty pending-queue message by passing `tickets={[]}` or a fixture that contains only waiting and resolved statuses.

- [ ] **Step 5: Implement operational feedback states**

For `loading`, render `role="status"` with `대시보드를 불러오는 중입니다.`. For `error`, render `role="status"`, explanatory text, and a design-system `다시 시도` button that sets local state to `ready`. With no pending tickets, render `role="status"` with `처리 대기 티켓이 없습니다.`. Do not use timers.

- [ ] **Step 6: Run dashboard tests to verify they pass**

Run: `npm run test -- src/features/dashboard/DashboardPage.test.tsx`

Expected: PASS with summary, queue navigation, loading, error/retry, and empty-queue coverage.

- [ ] **Step 7: Assemble the dashboard in `App`**

Make `App` own `"dashboard" | "tickets"` screen state, render `AppShell`, and show `DashboardPage` by default. Its `App.test.tsx` must use `userEvent` to select `티켓 목록`, then assert that the ticket-list heading is visible. This composition is intentionally separate from `AppShell`'s own interaction test.

- [ ] **Step 8: Run the assembled app test**

Run: `npm run test -- src/app/App.test.tsx`

Expected: PASS; the default dashboard and ticket-list navigation destination are both rendered through the real app composition.

- [ ] **Step 9: Commit the dashboard screen**

```bash
git add src/app/App.tsx src/app/App.test.tsx src/features/dashboard/DashboardPage.tsx src/features/dashboard/DashboardPage.test.tsx src/styles/app.css
git commit -m "feat: add operations dashboard"
```

### Task 4: Connect dashboard queue navigation and verify the assembled app

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/app/App.test.tsx`
- Modify: `src/features/tickets/TicketListPage.tsx`
- Modify: `src/features/tickets/TicketListPage.test.tsx`

**Interfaces:**
- Consumes: `DashboardPage` `onTicketOpen` callback and `TicketListPage` optional `onTicketOpen` callback.
- Produces: the app-owned selected ticket ID for the future ticket-detail destination and verified handoff behavior.

- [ ] **Step 1: Write a failing dashboard-to-detail handoff test**

```tsx
it("keeps the selected ticket ID when a dashboard queue item is opened", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
  expect(screen.getByText("선택한 티켓: TKT-1001")).toBeVisible();
});
```

- [ ] **Step 2: Run the handoff test to verify it fails**

Run: `npm run test -- src/app/App.test.tsx`

Expected: FAIL because `App` does not retain a selected ticket destination.

- [ ] **Step 3: Add the future-detail handoff boundary**

Extend `AppScreen` to include `{ name: "ticket-detail"; ticketId: string }`. Until the detail increment replaces it, render an accessible placeholder that states `선택한 티켓: <ticket ID>` and provides a `티켓 목록으로 돌아가기` button. Pass a handler that enters this destination to `DashboardPage` and `TicketListPage`; change list ticket subjects into accessible buttons that invoke the handler.

- [ ] **Step 4: Add a ticket-list subject navigation test**

```tsx
it("opens a ticket when its subject is activated", async () => {
  const onTicketOpen = vi.fn();
  const user = userEvent.setup();
  render(<TicketListPage onTicketOpen={onTicketOpen} />);

  await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
  expect(onTicketOpen).toHaveBeenCalledWith("TKT-1001");
});
```

- [ ] **Step 5: Run the focused app and ticket-list tests**

Run: `npm run test -- src/app/App.test.tsx src/features/tickets/TicketListPage.test.tsx`

Expected: PASS; clicking a queue or list subject preserves the ticket ID at the app boundary.

- [ ] **Step 6: Commit navigation handoff behavior**

```bash
git add src/app/App.tsx src/app/App.test.tsx src/features/tickets/TicketListPage.tsx src/features/tickets/TicketListPage.test.tsx
git commit -m "feat: connect ticket navigation"
```

### Task 5: Verify accessibility and the full quality gate

**Files:**
- Modify: `src/app/App.test.tsx`
- Modify: `src/features/dashboard/DashboardPage.test.tsx`
- Create if needed: `docs/design-system-feedback.md`

**Interfaces:**
- Consumes: all dashboard and navigation components.
- Produces: page-level accessibility evidence and documented design-system limitations only if one is verified.

- [ ] **Step 1: Add axe coverage for the assembled dashboard**

```tsx
import { axe, toHaveNoViolations } from "jest-axe";

expect.extend(toHaveNoViolations);

it("has no detectable accessibility violations on the dashboard", async () => {
  const { container } = render(<App />);
  expect(await axe(container)).toHaveNoViolations();
});
```

- [ ] **Step 2: Run the accessibility test and fix concrete issues**

Run: `npm run test -- src/app/App.test.tsx`

Expected: PASS, or a concrete axe failure that is fixed using semantic markup or a design-system API without suppressing rules.

- [ ] **Step 3: Record a verified design-system gap only when needed**

If a required accessible dashboard pattern cannot be expressed using package-root components, create `docs/design-system-feedback.md` with the component, scenario, impact, and suggested API addition. Do not modify the package.

- [ ] **Step 4: Run every quality gate**

Run:

```bash
npm run lint
npm run test
npm run build
```

Expected: every command exits 0, with dashboard and navigation interactions covered by `userEvent` and no detected axe violations.

- [ ] **Step 5: Commit verification changes**

```bash
git add src/app/App.test.tsx src/features/dashboard/DashboardPage.test.tsx docs/design-system-feedback.md
git commit -m "test: verify dashboard accessibility"
```

Only include `docs/design-system-feedback.md` when a verified gap exists.
