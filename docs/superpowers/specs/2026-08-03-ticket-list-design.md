# Ticket List Design

## Goal

Create the first Ununique Support Ops pilot screen: a desktop-first ticket list that validates the existing Ununique design-system components in a realistic B2B support workflow.

## Scope

The screen supports local mock data only. Operators can search tickets, filter by status and assignee, select tickets, and move through paginated results. The first version includes explicit loading and empty-result states; it does not include a server connection, authentication, bulk changes, ticket-detail navigation, or a mobile-specific layout.

## Layout and Components

- App shell: an app-specific `Container`-based layout with page title and introductory copy.
- Controls: `TextField` for keyword search, `Dropdown` controls for status and assignee, and a reset `Button` when filters are active.
- Results: a semantic ticket table with a header checkbox and a row checkbox for every visible ticket. Status is rendered with text, avoiding a new generic badge component.
- Footer: selected-ticket count plus `Pagination` for the current result page.
- States: the initial local-data transition has a visible loading state; no matching tickets shows a clear empty-state message and reset action.

All applicable controls are imported from `@escaperoomengs/ununique-design-system-web` via its package root. The app uses existing design-system typography, spacing, color, and shape tokens; it adds only minimal screen-specific composition styles.

## Data and State

`features/tickets` owns the `Ticket`, `TicketStatus`, and `Assignee` types and a typed local ticket fixture. The list component owns keyword, status, assignee, selected-ticket IDs, current page, and loading state.

Filtering is case-insensitive across ticket ID, subject, and customer name. Changing a search or filter resets pagination to page 1. Selection is retained only for tickets currently visible in the filtered result set. The header checkbox selects or clears the tickets on the current page.

## Accessibility

- Search and filter controls have associated labels or accessible names.
- The selection controls expose their ticket context through labels.
- The table uses semantic header and data cells.
- Empty and loading messages are announced through a status region.
- All control interactions are available through the keyboard-provided behavior of the design-system components.

## Testing

Testing Library with `userEvent` verifies keyword search, status and assignee filtering, page changes, and single/all-row selection. A jest-axe test covers the main ticket-list view. Tests assert user-observable behavior rather than internal state.

## Design-System Feedback

If the package APIs cannot express a compact support-table concern without custom tokens or a duplicate generic component, document the gap in `docs/design-system-feedback.md`. The design-system package is not changed in this pilot.
