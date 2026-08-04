# Ticket List Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop-first, accessible ticket-list screen backed by typed local mock data to validate the Ununique web design system.

**Architecture:** Keep the Vite app composition in `src/app`, and make `src/features/tickets` the sole owner of ticket data, filtering, selection, and list rendering. Use the design-system package directly for controls and typography; use screen-scoped CSS only for the semantic table layout and responsive safety.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4, `@escaperoomengs/ununique-design-system-web`, Vitest, Testing Library, jest-axe.

## Global Constraints

- Import the design system only from `@escaperoomengs/ununique-design-system-web` and its documented stylesheet; never import package internals.
- Do not add dependencies beyond the stack specified in `AGENTS.md` without explicit user approval.
- Use typed local mock data; do not add server, database, auth, file-upload, or real-time behavior.
- Do not reimplement design-system controls or add arbitrary hex values, inline styles, or a generic wrapper UI library.
- Every interactive behavior uses Testing Library `userEvent`; cover the ticket screen with jest-axe.
- Run `npm run lint`, `npm run test`, and `npm run build` before handoff.

---

## File Structure

- `package.json`, `vite.config.ts`, `tsconfig*.json`, `src/main.tsx`: Vite/React/TypeScript project and command configuration.
- `src/app/App.tsx`: App assembly and one-ticket-list route surface.
- `src/features/tickets/types.ts`: Domain types and displayed labels.
- `src/features/tickets/mockTickets.ts`: Typed local fixture data.
- `src/features/tickets/ticketListState.ts`: Pure filtering, paging, and selection helpers.
- `src/features/tickets/TicketListPage.tsx`: Controls, states, semantic table, and pagination composition.
- `src/features/tickets/TicketListPage.test.tsx`: User-observable list interactions and accessibility assertions.
- `src/styles/app.css`: Minimal app-specific table/layout styles using provided tokens only.
- `docs/design-system-feedback.md`: Only created if a verified component API gap appears.

### Task 1: Scaffold the app and test harness

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/app/App.tsx`
- Create: `src/styles/app.css`
- Create: `src/test/setup.ts`

**Interfaces:**
- Produces: `App` as the default application component and `npm run lint`, `npm run test`, `npm run build` scripts.
- Consumes: package-root exports and stylesheet from `@escaperoomengs/ununique-design-system-web`.

- [ ] **Step 1: Inspect the design-system package API before app code**

Run the package's installed type/export inspection and record the exact props for `Container`, `Title`, `TextField`, `Dropdown`, `Checkbox`, `Button`, and `Pagination`. Do not guess component props or use deep imports.

- [ ] **Step 2: Add a failing accessibility smoke test**

Create `src/app/App.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import App from './App';

expect.extend(toHaveNoViolations);

test('renders the ticket operations workspace without accessibility violations', async () => {
  const { container } = render(<App />);

  expect(screen.getByRole('heading', { name: '티켓 목록' })).toBeVisible();
  expect(await axe(container)).toHaveNoViolations();
});
```

- [ ] **Step 3: Run the smoke test to verify it fails**

Run: `npm run test -- src/app/App.test.tsx`

Expected: FAIL because the Vite app, test configuration, or `App` component does not yet exist.

- [ ] **Step 4: Create the minimal Vite app and test setup**

Configure the existing declared stack only. `src/main.tsx` imports the design-system stylesheet once, then `src/styles/app.css`, and renders `App`. `App` renders a `Container` with the `티켓 목록` heading so the smoke test has a real, accessible target.

- [ ] **Step 5: Run the smoke test to verify it passes**

Run: `npm run test -- src/app/App.test.tsx`

Expected: PASS with no axe violations.

- [ ] **Step 6: Commit the scaffolding**

```bash
git add package.json package-lock.json vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json src
git commit -m "chore: scaffold support ops app"
```

### Task 2: Model ticket data and pure list behavior

**Files:**
- Create: `src/features/tickets/types.ts`
- Create: `src/features/tickets/mockTickets.ts`
- Create: `src/features/tickets/ticketListState.ts`
- Test: `src/features/tickets/ticketListState.test.ts`

**Interfaces:**
- Produces: `Ticket`, `TicketStatus`, `Assignee`, `filterTickets`, `getPage`, and `togglePageSelection`.
- Consumes: no React or UI dependencies.

- [ ] **Step 1: Write the filtering test first**

```ts
import { filterTickets } from './ticketListState';
import { tickets } from './mockTickets';

test('matches a keyword against ticket ID, subject, and customer name', () => {
  expect(filterTickets(tickets, { keyword: '결제', status: 'all', assigneeId: 'all' }))
    .toEqual(expect.arrayContaining([expect.objectContaining({ subject: '결제 내역 확인 요청' })]));
});
```

- [ ] **Step 2: Run the filtering test to verify it fails**

Run: `npm run test -- src/features/tickets/ticketListState.test.ts`

Expected: FAIL because ticket fixtures and `filterTickets` are absent.

- [ ] **Step 3: Implement typed fixtures and minimal pure helpers**

Define `TicketStatus` as `new | in_progress | waiting_customer | resolved`; define named assignees and at least 12 tickets so pagination is meaningful. Implement case-insensitive keyword matching on ID, subject, and customer name, exact status/assignee filtering, page slicing, and current-page selection toggling without mutating inputs.

- [ ] **Step 4: Add paging and selection tests**

```ts
test('returns only the requested page', () => {
  expect(getPage(tickets, 2, 5)).toHaveLength(5);
});

test('selects every ticket displayed on a page', () => {
  const page = getPage(tickets, 1, 5);
  expect(togglePageSelection(new Set(), page, true)).toEqual(new Set(page.map((ticket) => ticket.id)));
});
```

- [ ] **Step 5: Run the state tests to verify they pass**

Run: `npm run test -- src/features/tickets/ticketListState.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit the ticket domain layer**

```bash
git add src/features/tickets/types.ts src/features/tickets/mockTickets.ts src/features/tickets/ticketListState.ts src/features/tickets/ticketListState.test.ts
git commit -m "feat: add ticket list state"
```

### Task 3: Compose the interactive ticket-list screen

**Files:**
- Create: `src/features/tickets/TicketListPage.tsx`
- Modify: `src/app/App.tsx`
- Modify: `src/styles/app.css`
- Test: `src/features/tickets/TicketListPage.test.tsx`

**Interfaces:**
- Consumes: `tickets`, ticket state helpers, and package-root design-system controls.
- Produces: `TicketListPage`, rendered by `App`.

- [ ] **Step 1: Write the keyword interaction test first**

```tsx
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { TicketListPage } from './TicketListPage';

test('filters the visible tickets when an operator searches', async () => {
  const user = userEvent.setup();
  render(<TicketListPage />);

  await user.type(screen.getByRole('textbox', { name: '티켓 검색' }), '결제');

  expect(screen.getByText('결제 내역 확인 요청')).toBeVisible();
  expect(screen.queryByText('로그인 오류 문의')).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the interaction test to verify it fails**

Run: `npm run test -- src/features/tickets/TicketListPage.test.tsx`

Expected: FAIL because `TicketListPage` is not implemented.

- [ ] **Step 3: Implement the smallest screen that makes search pass**

Use `Container`, `Title`, and `TextField` from the design system. Render a semantic table with ticket number, subject, customer, status, assignee, and updated time. Keep local state in `TicketListPage`; calculate the filtered tickets with `filterTickets`.

- [ ] **Step 4: Add filter, selection, pagination, loading, and empty-state tests**

```tsx
test('shows an empty-state reset action when no ticket matches', async () => {
  const user = userEvent.setup();
  render(<TicketListPage />);

  await user.type(screen.getByRole('textbox', { name: '티켓 검색' }), '없는 문의');

  expect(screen.getByRole('status')).toHaveTextContent('조건에 맞는 티켓이 없습니다');
  await user.click(screen.getByRole('button', { name: '필터 초기화' }));
  expect(screen.getByText('결제 내역 확인 요청')).toBeVisible();
});
```

Use the verified `Dropdown`, `Checkbox`, and `Pagination` APIs to test status/assignee conditions, a row selection, current-page select-all, and a move to page 2. Test the initial loading status with a deterministic one-render state transition, not an arbitrary timeout.

- [ ] **Step 5: Implement each interaction minimally and keep the test suite green**

Reset the page to 1 after every search/filter change. Label row checkboxes with the ticket ID and subject. Give the header checkbox the accessible name `현재 페이지 티켓 전체 선택`. Display the selected count and preserve selection only in the current filtered result set. Render loading and no-results content inside `role="status"`.

- [ ] **Step 6: Run focused interaction tests**

Run: `npm run test -- src/features/tickets/TicketListPage.test.tsx`

Expected: PASS with all list interactions covered by `userEvent`.

- [ ] **Step 7: Commit the ticket-list screen**

```bash
git add src/app/App.tsx src/features/tickets/TicketListPage.tsx src/features/tickets/TicketListPage.test.tsx src/styles/app.css
git commit -m "feat: add ticket list screen"
```

### Task 4: Verify accessibility, quality gates, and design-system feedback

**Files:**
- Modify: `src/features/tickets/TicketListPage.test.tsx`
- Create if needed: `docs/design-system-feedback.md`

**Interfaces:**
- Produces: full-screen accessibility coverage and documented package gaps, if any.

- [ ] **Step 1: Add the page-level axe test**

```tsx
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('has no detectable accessibility violations', async () => {
  const { container } = render(<TicketListPage />);
  expect(await axe(container)).toHaveNoViolations();
});
```

- [ ] **Step 2: Run the axe test to verify it fails or passes for an understood reason**

Run: `npm run test -- src/features/tickets/TicketListPage.test.tsx`

Expected: first failure identifies a concrete semantic or labeling problem, or PASS only if the test is introduced after an already verified accessible implementation. Fix actual violations without suppressing axe rules.

- [ ] **Step 3: Fix any accessibility issue using the design-system API or semantic markup**

Do not add an arbitrary `aria-*` workaround where a connected label or semantic table markup provides the correct accessible name. Record a design-system gap only when a verified package limitation prevents the required accessible interaction.

- [ ] **Step 4: Run every quality gate**

Run:

```bash
npm run lint
npm run test
npm run build
```

Expected: all commands exit 0 with no warnings that indicate an unhandled error.

- [ ] **Step 5: Commit final verification changes**

```bash
git add src/features/tickets/TicketListPage.test.tsx docs/design-system-feedback.md
git commit -m "test: verify ticket list accessibility"
```

Only include `docs/design-system-feedback.md` when a verified gap exists.
