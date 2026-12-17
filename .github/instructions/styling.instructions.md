---
name: Styling
description: CSS conventions (CSS modules + Equinor Design System tokens)
applyTo: "**/*.module.css, **/*.css"
---

# Styling conventions

## CSS modules

- **Use `*.module.css`** for all new styling, co-located with the component
  and named after it in camelCase: `environmentCard.module.css` next to
  `EnvironmentCard.tsx`.
- Import as `styles` and reference classes as `styles.className`. Class names
  in the module are camelCase.
- Do **not** add new BEM-style `style.css` files or global selectors for
  component styling. Existing `style.css` files are legacy; migrate one to a
  module only when you are already changing that component substantially.
- Global styles live in `src/style/` (ITCSS-ish: settings, generic, elements,
  objects, overrides) and are imported once via `src/style.css`. Only touch
  them for truly global concerns.

## Equinor Design System

- **Use EDS CSS variables** from `src/style/eds-tokens.css` (`--eds_*`) for
  colours, spacing, typography and elevation. Do not hard-code hex colours,
  pixel spacing or font sizes that EDS already defines.
- Prefer EDS components (`@equinor/eds-core-react`) over restyled HTML; style
  the layout *around* EDS components rather than overriding their internals.
- Biome also checks CSS files; run `npm run lint-fix` rather than
  hand-formatting.
