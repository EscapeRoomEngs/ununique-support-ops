# Design-system feedback

## Heading semantics are coupled to visual size

`Heading` maps `fontStyle="Large"`, `"Medium"`, and `"Small"` directly to native `h1`, `h2`, and `h3` elements. The support console therefore uses the Medium visual treatment for every h2 section even when a denser visual size would be preferable. Expose a semantic heading-level or `as` API independent of visual `fontStyle` so consumers can preserve the document outline without coupling it to type scale.

## Title cannot choose a semantic element

`Title` always renders `h4`, `h5`, or `h6` according to its visual `fontStyle`. Dashboard status counts need Title emphasis but are values inside an already-labelled h2 section, not additional headings. The console currently passes `role="presentation"` to avoid introducing skipped or misleading heading levels. Add an `as` or semantic-element prop so Title typography can be rendered as non-heading text when the content is not a document heading.

## Container has no inset API

`Container` exposes layout direction, alignment, gap, surface color, border color, and radius, but no padding/inset prop. Without consumer CSS, content sits directly against a bordered surface. The console temporarily applies token-based padding only to its existing ticket-list, dashboard, and ticket-detail surface classes; `Container` continues to own their background, border, radius, and child spacing. Expose a token-constrained padding/inset API so this feature-local workaround can be removed.

## Form-control wrappers cannot request fluid width

`TextField` and `Dropdown` expose fixed size presets but no `fullWidth` or wrapper-class API. `TextField` passes `className` to its input, while `Dropdown` passes it to its button, so neither API can size the fixed-width wrapper on a responsive form row. The console limits its workaround to immediate wrapper selectors inside feature-specific search and fieldset containers, and assigns feature classes directly to Dropdown buttons instead of targeting `fieldset > div > button`. Expose a fluid-width option or a public wrapper class/style hook so applications do not depend on component DOM structure.

## Responsive breakpoint token unavailable

The package exposes spacing and radius tokens but no breakpoint token or responsive container API. The support console uses the single `@media (max-width: 48rem)` breakpoint to reduce the shared app-shell inset and stack screen-specific grids and filters on compact viewports; layout spacing remains token-based, and responsive tables use `max-content` rather than a literal width. Expose responsive breakpoint tokens or container-query APIs so consumer applications can keep all responsive thresholds inside the design system.
