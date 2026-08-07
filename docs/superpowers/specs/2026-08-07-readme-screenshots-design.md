# README screenshots

## Goal

Show the support-console pilot and its responsive layout directly in the README.

## Scope

- Capture the ticket-detail screen at desktop and 390px mobile widths.
- Store both PNGs in `docs/screenshots/`.
- Add a short `화면 예시` section after the feature list in `README.md`.
- Commit the responsive layout, package update, screenshots, and README together.
- Open a draft PR against `main`.

## Constraints

- Use the existing local mock ticket only.
- Do not change the design-system package or add dependencies.
- Exclude existing `tmp/` files and unrelated artifacts.

## Verification

- Confirm desktop content uses the available layout width.
- Confirm the 390px screen has no horizontal overflow.
- Run lint, test, and build before publishing.
