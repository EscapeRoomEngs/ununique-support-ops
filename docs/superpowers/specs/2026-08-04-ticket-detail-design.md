# Ticket Detail Design

## Goal

Replace the selected-ticket placeholder with an accessible ticket-detail screen that lets an operator understand the customer inquiry and its processing context.

## Scope

The screen uses only typed local mock data. It adds detail data to the existing `Ticket` domain model rather than creating a second detail-only fixture. Ticket processing actions remain out of this increment; the completed detail layout provides the context and page boundary where those controls will be added next.

## Data Model

Each ticket gains:

- `message`: the operator-readable inquiry body.
- `customer`: an object with organization name, contact name, email address, and plan name.
- `history`: ordered records with an ID, event message, actor name, and timestamp.

Every existing ticket fixture has non-empty detail data. The list and dashboard continue to use the existing top-level customer name, status, assignee ID, and update timestamp, so existing aggregation and filtering remain unchanged.

## Detail Screen

`TicketDetailPage` receives a `ticketId` and an `onBackToList` callback. It looks up the ticket from the shared fixture and renders:

- A page title containing the ticket subject and ID, plus a `티켓 목록으로 돌아가기` action.
- The current status and assigned operator as text.
- A labeled inquiry section with the message body.
- A labeled customer-information section with organization, contact, email, and plan.
- A labeled processing-history section with a semantic ordered list. Every history item displays the event, actor, and formatted timestamp.

If the ID is unknown, the page displays an explicit not-found status message and offers the same return action. Loading and error are deterministic component inputs: they announce clear status text, and the error state has a retry action that returns the component to ready state. No timer or server request is introduced.

## Navigation

`App` retains its existing discriminated `ticket-detail` screen state. It replaces the current placeholder with `TicketDetailPage`; dashboard and ticket-list subject buttons keep using the same `openTicket(ticketId)` callback. Returning from detail changes the app screen to the ticket list.

## Accessibility and Styling

- `Button`, `Container`, and typography components come only from the design-system package root.
- The return action is a named design-system button.
- Detail subsections are landmark regions with headings, and processing history is a semantic ordered list.
- Loading, not-found, and error content uses `role="status"`.
- New CSS is limited to detail-screen composition and uses existing design-system tokens; no generic component wrapper, arbitrary hex colors, or inline style is added.

## Testing

Testing Library with `userEvent` covers opening a ticket from the app, rendering inquiry/customer/history details, returning to the list, unknown ticket feedback, and error retry. `jest-axe` covers the ready ticket-detail screen. Existing list and dashboard behavior remain in the full quality gate.

## Out of Scope

- Editing status, assignee, or customer data; saving replies; confirmation dialogs; server integration; attachments; and real-time ticket updates. These belong to the ticket-processing increment.
