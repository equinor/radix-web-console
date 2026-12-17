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

## Semantic buttons

- Bare `<button>` elements (including `Typography as="button"`) are reset
  globally by `src/style/elements.button.css`: no padding, border or
  background, inherited font and colour, pointer cursor, focus outline kept.
  `sanitize.css` only normalises buttons and leaves the browser chrome on, so
  without this reset a semantic button looks like a grey form button.
- Don't repeat `border: none` / `background: none` / `font: inherit` /
  `cursor: pointer` in component modules; add only the component's own look.
- EDS `Button` is unaffected (it styles itself and the reset has zero
  specificity). Use it for real buttons; reach for a bare `<button>` only
  when the control must look like text, a link or a custom shape.

## Migrating global CSS

- Before scoping or removing a selector, search the whole repository for its
  classes and related selectors in markup, styles and dynamic class names.
  Global CSS can affect other components unintentionally, including through
  ancestor, descendant, element and state selectors.
- Preserve styling for every affected consumer, not just the component being
  migrated. Verify the affected views visually where practical; if usage cannot
  be ruled out or verified, retain the necessary global styles and report it.

## Equinor Design System

- **Use EDS CSS variables** from `src/style/eds-tokens.css` (`--eds_*`) for
  colours, spacing, typography and elevation. Do not hard-code hex colours,
  pixel spacing or font sizes that EDS already defines.
- Prefer EDS components (`@equinor/eds-core-react`) over restyled HTML; style
  the layout *around* EDS components rather than overriding their internals.
- Biome also checks CSS files; run `npm run lint-fix` rather than
  hand-formatting.
