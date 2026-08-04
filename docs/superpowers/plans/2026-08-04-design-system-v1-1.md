# Design System 1.1.0 Adoption Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the support operations app to design system 1.1.0 while preserving the Red theme and validating its keyboard interaction contracts.

**Architecture:** `App` becomes the explicit Red theme boundary by wrapping `AppShell` in the design system's root `ThemeProvider`. Existing pages continue to consume root-package components only. Tests verify the observable theme attribute and keyboard interactions through the real TabBar and Dropdown used by the app.

**Tech Stack:** React 19, TypeScript, Vite, Vitest, Testing Library userEvent, jest-axe, `@escaperoomengs/ununique-design-system-web` 1.1.0.

## Global Constraints

- Use only root exports from `@escaperoomengs/ununique-design-system-web` and keep its `styles.css` root import.
- Preserve the Red brand by setting `ThemeProvider theme="red"`; do not introduce Orange styling.
- Do not add dependencies or modify the design system package.
- Use `userEvent.keyboard` for the new interactions and keep existing axe coverage.
- Run `npm run lint`, `npm run test`, and `npm run build` before publishing.

---

### Task 1: Lock the 1.1.0 App Contracts with Failing Tests

**Files:**
- Modify: `src/app/App.test.tsx`
- Modify: `src/features/tickets/TicketListPage.test.tsx`

**Interfaces:**
- Consumes: `App`, `TicketListPage`, and their existing public accessible roles.
- Produces: regression coverage for `[data-uui-theme="red"]`, ArrowRight TabBar navigation, and ArrowDown/Enter status filtering.

- [ ] **Step 1: Write the failing app-level tests**

```tsx
it("declares the Red design system theme boundary", () => {
  render(<App />);

  expect(screen.getByRole("main").closest("[data-uui-theme]")).toHaveAttribute(
    "data-uui-theme",
    "red",
  );
});

it("moves to the ticket list with the TabBar ArrowRight key", async () => {
  const user = userEvent.setup();
  render(<App />);

  screen.getByRole("tab", { name: "대시보드" }).focus();
  await user.keyboard("{ArrowRight}");

  expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
});
```

- [ ] **Step 2: Write the failing dropdown keyboard test**

```tsx
it("filters tickets when an operator selects New with the keyboard", async () => {
  const user = userEvent.setup();
  render(<TicketListPage />);

  const statusFilter = within(screen.getByRole("group", { name: "상태" })).getByRole(
    "combobox",
    { name: "전체 상태" },
  );
  statusFilter.focus();
  await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");

  expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
  expect(screen.queryByText("로그인 오류 문의")).not.toBeInTheDocument();
});
```

- [ ] **Step 3: Run the focused tests to verify the pre-upgrade contract fails**

Run: `npm test -- src/app/App.test.tsx src/features/tickets/TicketListPage.test.tsx`

Expected: FAIL because 1.0.0 has no rendered theme boundary and does not expose the 1.1.0 Dropdown `combobox` contract.

### Task 2: Upgrade and Declare the Red Theme Boundary

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/app/App.tsx`
- Test: `src/app/App.test.tsx`
- Test: `src/features/tickets/TicketListPage.test.tsx`

**Interfaces:**
- Consumes: `ThemeProvider` from the design system root package, with `theme?: "red" | "orange"`.
- Produces: an `App` subtree rooted at `data-uui-theme="red"` and dependency resolution at 1.1.0.

- [ ] **Step 1: Update the package without adding new dependencies**

Run: `npm install @escaperoomengs/ununique-design-system-web@1.1.0`

Expected: `package.json` and `package-lock.json` resolve the design system to 1.1.0 only.

- [ ] **Step 2: Wrap the application shell with the provider**

```tsx
import { ThemeProvider } from "@escaperoomengs/ununique-design-system-web";

return (
  <ThemeProvider theme="red">
    <AppShell activeScreen={activeScreen} onNavigate={navigate}>
      {screen.name === "dashboard" ? <DashboardPage onTicketOpen={openTicket} /> : null}
      {screen.name === "tickets" ? <TicketListPage onTicketOpen={openTicket} /> : null}
      {screen.name === "ticket-detail" ? (
        <TicketDetailPage
          ticketId={screen.ticketId}
          onBackToList={() => setScreen({ name: "tickets" })}
        />
      ) : null}
    </AppShell>
  </ThemeProvider>
);
```

- [ ] **Step 3: Run the focused tests to verify the new contracts pass**

Run: `npm test -- src/app/App.test.tsx src/features/tickets/TicketListPage.test.tsx`

Expected: PASS, with the app theme boundary, TabBar ArrowRight navigation, and Dropdown keyboard filtering all verified.

### Task 3: Validate the Updated Design System Integration

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `src/app/App.tsx`
- Modify: `src/app/App.test.tsx`
- Modify: `src/features/tickets/TicketListPage.test.tsx`

**Interfaces:**
- Consumes: the complete Task 2 application and dependency update.
- Produces: a clean, releasable design system update with no application-specific compatibility workaround unless verification identifies one.

- [ ] **Step 1: Inspect the final diff for unintended package or style changes**

Run: `git diff --check && git diff -- package.json package-lock.json src/app/App.tsx src/app/App.test.tsx src/features/tickets/TicketListPage.test.tsx`

Expected: only the 1.1.0 dependency resolution, `ThemeProvider`, and the three keyboard/theme regression tests are present.

- [ ] **Step 2: Run the required quality gates**

Run: `npm run lint`

Expected: PASS with no ESLint errors.

Run: `npm run test`

Expected: PASS with the existing axe tests and all interaction tests green.

Run: `npm run build`

Expected: PASS after TypeScript compiles against the 1.1.0 declarations and Vite produces the application bundle.

- [ ] **Step 3: Commit the implementation**

```bash
git add package.json package-lock.json src/app/App.tsx src/app/App.test.tsx src/features/tickets/TicketListPage.test.tsx
git commit -m "feat: adopt design system v1.1"
```
