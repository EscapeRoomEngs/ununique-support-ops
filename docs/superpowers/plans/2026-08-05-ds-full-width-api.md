# DS Full-width API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace consumer DOM-width workarounds with the new design-system public API.

**Architecture:** Upgrade the package to its current published version, inspect its declared `TextField` and `Dropdown` API, and apply the documented fluid-width prop at each affected call site. Delete only CSS selectors made unnecessary by that API and update the resolved DS feedback.

**Tech Stack:** React, TypeScript, Vite, Vitest, `@escaperoomengs/ununique-design-system-web`.

## Global Constraints

- Keep the dependency version exact.
- Use only package root imports and public component props.
- Do not add dependencies or replacement UI components.
- Keep existing unrelated worktree changes intact.

---

### Task 1: Adopt the package full-width API

**Files:**
- Modify: `package.json`, `package-lock.json`
- Modify: `src/features/tickets/TicketListPage.tsx`, `src/features/tickets/TicketDetailPage.tsx`
- Modify: `src/styles/app.css`, `docs/design-system-feedback.md`
- Test: `src/features/tickets/TicketListPage.test.tsx`, `src/features/tickets/TicketDetailPage.test.tsx`

- [x] **Step 1: Update the package to the published version and inspect its declarations.**

Run: `npm install --save-exact @escaperoomengs/ununique-design-system-web@1.2.0`

- [x] **Step 2: Write a failing render test for each affected screen that requires the design-system full-width wrapper class.**

Expected: the tests fail until each control receives the public `fullWidth` prop.

- [x] **Step 3: Apply that prop to every affected TextField and Dropdown, delete their consumer class names and wrapper-width selectors, and remove the resolved feedback entry.**

- [x] **Step 4: Run `npm run test`, `npm run lint`, and `npm run build`.**

Expected: all commands exit zero.
