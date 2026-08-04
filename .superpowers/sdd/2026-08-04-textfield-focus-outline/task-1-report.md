# Task 1 report — TextField focus outline

## Scope delivered

- Added keyboard-focus regression coverage for the ticket-list search field and ticket-detail reply field.
- Limited focus-outline removal to the existing feature wrappers' immediate `TextField` child:
  - `.ticket-list-page__filter-search > div:has(input:focus-visible)`
  - `.ticket-detail-page__processing-field > div:has(input:focus-visible)`
- Preserved the design system's focus-within border by changing only `outline` and `outline-offset`.
- Recorded the missing public `TextField` wrapper/focus-appearance API in the design-system feedback document.

## Automated verification

- `npm test -- TicketListPage.test.tsx TicketDetailPage.test.tsx` — 2 files, 21 tests passed both after adding the focus assertions and after the CSS-only visual change. Existing keyboard focus behavior was already present, as expected for a styling fix.
- `npm run lint` — passed.
- `npm run test` — 9 files, 46 tests passed after the clear-action regression test was added.
- `npm run build` — passed (`tsc -b && vite build`).

JSDOM does not calculate `:focus-visible` styles, so the automated tests intentionally protect the fields' keyboard focus and retain existing axe coverage instead of asserting visual CSS.

## Browser verification

Local Vite page checked at `http://127.0.0.1:5173/` in Chrome on 2026-08-04.

- Ticket list: after selecting `티켓 목록`, pressing Tab focused `#ticket-search`. The wrapper matched `.ticket-list-page__filter-search > div:has(input:focus-visible)`; its computed outline was `none 3px`.
- Ticket detail: after opening `TKT-1001`, keyboard navigation from the assignee control focused `#ticket-reply`. The wrapper matched `.ticket-detail-page__processing-field > div:has(input:focus-visible)`; its computed outline was `none 3px`.

In both checks the wrapper border remained `1px solid rgb(255, 64, 83)`, confirming the design-system focus-within border was not removed.

## Approved border-reset exception

The initial browser check found the `input` retained its browser-native `2px inset rgb(118, 118, 118)` border inside the DS pink wrapper border. The user approved a narrow exception to remove that remaining black/double treatment.

- Added `border: 0` only to the immediate-child inputs beneath the existing search and reply feature wrappers.
- Updated the focus design spec and implementation plan to record this exception; no colors, shadows, inline styles, dependencies, package changes, or other fields changed.
- Rechecked in Chrome with keyboard focus after reload:
  - `#ticket-search`: focused after Tab; input border `0px none rgb(35, 37, 39)`, wrapper border `1px solid rgb(255, 64, 83)`, wrapper outline `none 3px`.
  - `#ticket-reply`: focused by Tab navigation from the status control; input border `0px none rgb(35, 37, 39)`, wrapper border `1px solid rgb(255, 64, 83)`, wrapper outline `none 3px`.

Both screenshots showed only the single DS pink wrapper border; the black inset input border was absent.

## Clear-action focus follow-up

- Updated the two wrapper outline-suppression predicates from `:has(input:focus-visible)` to `:has(:focus-visible)` so they match the design system wrapper condition when the clear action receives keyboard focus.
- Kept `border: 0` restricted to the two input selectors; the clear button retains its own design-system focus indicator.
- Added a keyboard regression test that enters a non-empty reply and tabs to the `입력 지우기` button.
- Chrome follow-up: a non-empty `#ticket-reply` tabbed to `입력 지우기`, which received its own visible focus indicator. The wrapper matched `:has(:focus-visible)` while its outline remained `none`; `#ticket-reply` retained `border: 0` and, after Shift+Tab, the DS pink wrapper border was the only input focus treatment.

## Files and commit

- `src/styles/app.css`
- `src/features/tickets/TicketListPage.test.tsx`
- `src/features/tickets/TicketDetailPage.test.tsx`
- `docs/design-system-feedback.md`
- `docs/superpowers/specs/2026-08-04-textfield-focus-outline-design.md`
- `docs/superpowers/plans/2026-08-04-textfield-focus-outline.md`
- `.superpowers/sdd/2026-08-04-textfield-focus-outline/task-1-report.md`

Commit: `fix: simplify text field focus treatment` (Task 1 scope only).

## Concerns

- The selector deliberately relies on the current immediate `TextField` wrapper because the public component API provides neither wrapper `className` nor a focus-appearance option. The documented design-system feedback is the follow-up needed to remove this DOM dependency.
- The input border reset is deliberately restricted to two existing feature wrappers and remains a temporary DOM-dependent workaround until the design system exposes a wrapper/focus-appearance or input-border-reset API.
