# Dashboard and Navigation Design

## Goal

Add a minimal application shell and dashboard that let operators move between the ticket list, dashboard, and ticket detail without adding a routing dependency.

## Scope

This increment delivers the application shell and dashboard only. It keeps all data in the existing typed local ticket fixture. Ticket detail and ticket-processing controls are separate follow-up increments, but the navigation state includes a ticket-detail destination so the dashboard and list can hand off a selected ticket through one shared interface.

## Navigation

`App` owns one discriminated screen state:

- `dashboard`
- `tickets`
- `ticket-detail` with a selected ticket ID

The app shell renders a persistent navigation area using `TabBar`, plus the selected screen. It receives callbacks from feature screens to move to another screen. This deliberately does not change the browser URL or implement back/forward behavior: the pilot must not add a routing dependency, and direct URLs are not part of its scope.

The initial screen is the dashboard. The navigation exposes accessible names for the dashboard and ticket-list destinations. The existing ticket list receives an optional ticket-selection callback; clicking a ticket subject opens that ticket's detail destination once the screen is implemented.

## Dashboard

`features/dashboard` owns dashboard-only aggregation helpers and rendering. It consumes the ticket fixture through explicit function arguments rather than owning a second source of truth.

The dashboard contains:

- A `Heading` and explanatory copy.
- Four status summary cards, composed from `Container` and typography components, for 신규, 처리 중, 고객 응답 대기, and 처리 완료 tickets.
- A processing-queue table containing 신규 and 처리 중 tickets, with ticket number, title, customer, status, assignee, and last-update information.
- A ticket-title button in every queue row that requests navigation to the selected ticket detail.

The view has explicit loading, error, and empty queue states. Loading and error state are deterministic component inputs, following the ticket-list pattern; retry moves the component to its ready state. A queue with no actionable tickets shows a clear empty-state message.

## Accessibility and Styling

- `TabBar`, `Button`, `Container`, and typography are imported only from the design-system package root.
- Summary cards use labels that bind the displayed count to its status.
- The queue table uses semantic headings, column headers, and an accessible ticket-title button.
- Loading, error, and empty queue feedback uses a status region.
- The app adds only screen-scoped CSS composition using provided design-system tokens; it does not add a generic component library, arbitrary hex colors, or inline styles.

## Testing

Testing Library with `userEvent` covers:

- Switching between the dashboard and ticket-list navigation destinations.
- Accurate per-status counts for the local ticket fixture.
- Navigating from a pending ticket to its selected detail destination.
- Loading, error/retry, and empty queue feedback.

`jest-axe` covers the rendered app shell and dashboard. All quality gates remain `npm run lint`, `npm run test`, and `npm run build`.

## Out of Scope

- URL-based routing, browser back/forward integration, authentication, server data, file uploads, real-time updates, SLA automation, and a generic dashboard-card abstraction.
- The visual and interactive content of the ticket-detail and ticket-processing screens; these will be designed in their own increments.
