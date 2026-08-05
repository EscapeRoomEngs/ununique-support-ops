# Design System 1.1.0 Adoption Design

## Goal

Upgrade the support operations pilot to `@escaperoomengs/ununique-design-system-web` 1.1.0 and validate its explicit theme boundary and improved keyboard interaction contracts without changing the product's existing Red brand.

## Scope

- Update the design system dependency from 1.0.0 to 1.1.0.
- Wrap the app root in `ThemeProvider theme="red"`.
- Add user-facing keyboard regression tests for the app navigation and ticket-list status filter.
- Keep the current screen structure, mock data, and application-specific CSS unchanged unless the package update requires a compatibility fix.

## Non-goals

- Do not switch the product to the Orange theme; that is a brand decision outside this pilot task.
- Do not modify the design system package or import its internal paths.
- Do not add dependencies or redesign application-only UI.

## Architecture

`main.tsx` remains the bootstrap entrypoint. `App` declares the Red `ThemeProvider` around `AppShell`, making the theme boundary observable in existing app-level tests. The existing root package imports remain unchanged. App-level and ticket-list tests use Testing Library `userEvent.keyboard` to exercise the public TabBar and Dropdown behavior supplied by 1.1.0.

The work is implemented on `feature/design-system-v1-1`, a sibling stacked branch based on `feature/ticket-list`, so it can be reviewed independently of ticket processing.

## Validation

- A navigation test verifies keyboard selection reaches the ticket-list screen.
- A filter test verifies keyboard interaction selects the New status and narrows visible tickets.
- Existing axe coverage remains in place.
- Run `npm run lint`, `npm run test`, and `npm run build` after the dependency update.
