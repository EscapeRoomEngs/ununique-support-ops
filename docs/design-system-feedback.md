# Design-system feedback

## Heading semantics are coupled to visual size

`Heading` maps `fontStyle="Large"`, `"Medium"`, and `"Small"` directly to native `h1`, `h2`, and `h3` elements. The ticket-list page needs the Small visual treatment for peer section headings while preserving an h1 page heading and h2 section hierarchy. Because the component has no semantic-level or `as` prop, the page must override the exposed heading role with `role="heading" aria-level={2}`. Expose a semantic heading-level API independent of visual `fontStyle` so consumers do not need this accessibility workaround.

## Responsive breakpoint token unavailable

The package exposes spacing and radius tokens but no breakpoint token or responsive container API. The support console uses the single `@media (max-width: 48rem)` breakpoint to reduce the shared app-shell inset and stack screen-specific grids and filters on compact viewports; layout spacing remains token-based, and responsive tables use `max-content` rather than a literal width. Expose responsive breakpoint tokens or container-query APIs so consumer applications can keep all responsive thresholds inside the design system.
