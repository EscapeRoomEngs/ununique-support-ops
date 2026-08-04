# Ticket Processing Design

## Goal

Allow an operator to update a ticket's status and assignee, register a reply, and confirm all changes in one accessible dialog before local state is updated.

## Scope

The processing controls are added to the existing ticket-detail page. The pilot continues to use local typed data only: no server request, persistence, authentication, or real-time synchronization is introduced. Confirming a change updates the single ticket collection held by `App`, so the ticket list, dashboard, and detail view immediately show the same state.

## State Ownership and Data Flow

`App` initializes editable ticket state from the existing fixture and passes the selected ticket plus an `onTicketUpdate` callback to `TicketDetailPage`. Dashboard and ticket-list components receive the same collection as a prop, replacing their direct fixture dependency.

`TicketDetailPage` holds draft values for status, assignee ID, and reply text. Clicking `변경사항 저장` does not update app state; it opens a confirmation dialog containing a concise summary of every pending change. Confirming the dialog calls `onTicketUpdate` with the new values, then app state:

- updates the ticket status and assignee;
- uses the confirmation time as `updatedAt`;
- prepends processing-history records for changed status, changed assignee, and a non-empty reply;
- clears the local success message only when a subsequent draft edit begins.

Canceling or closing the dialog leaves the ticket and its history unchanged. A save button is disabled if status, assignee, and reply all match their initial values or the reply is blank with no other change.

## Processing UI

The detail page adds a labeled `티켓 처리` section after customer information and before processing history:

- `Dropdown` controls for status and assignee.
- A labeled `TextField` for the reply text.
- A `변경사항 저장` `Button`.
- A success status message after confirmation that explains the ticket was updated.

The detail page uses the package-root `Dialog` for confirmation. The dialog title is `티켓 변경사항을 저장할까요?`; its content lists only changed fields and includes the reply when supplied. It exposes `취소` and `저장` actions. The detail page keeps the existing loading, error, and unknown-ticket feedback behavior; processing controls are only visible in the ready known-ticket state.

## Accessibility and Styling

- All controls use package-root `Dropdown`, `TextField`, `Button`, and `Dialog` components.
- Every input has a connected label or accessible name.
- The dialog is opened only by an explicit user action and has meaningful visible actions.
- Success feedback uses `role="status"` and tells the operator that the ticket, assignment, and history are now updated.
- New styles are screen-scoped composition using design-system tokens only. No generic wrapper library, inline style, or arbitrary hex color is introduced.

## Testing

Testing Library with `userEvent` verifies draft editing, disabled saving for no changes, confirmation before mutation, cancellation without mutation, confirmation that updates list/detail/dashboard-visible state, reply history creation, and success feedback. `jest-axe` covers the ready detail view with processing controls and the open dialog. Full quality gates remain `npm run lint`, `npm run test`, and `npm run build`.

## Out of Scope

- Server persistence, attachment upload, rich-text reply editor, deleting tickets, bulk updates, automatic assignment, SLA rules, and notifications.
