---
name: new-component
description: Scaffold a new React component the Radix Web Console way (placement, file naming, CSS module, story, test). Use when asked to create, add or scaffold a component, card, list, table, form or dialog.
argument-hint: "<ComponentName> [page it belongs to]"
---

# New component

This skill sequences the decisions. The rules themselves live in
`.github/copilot-instructions.md` (placement, naming, file separation) and
`.github/instructions/react-components.instructions.md` (component shape,
markup, deprecated components); read both before writing code.

## 1. Check for an existing component

Search `src/components` for something similar. Prefer extending it over
adding a near-duplicate, and skip anything listed as deprecated.

## 2. Decide where it lives

Reusable UI → `src/components/`; used by one page → `src/pages/<page>/components/`.
Ask the user if unclear. Placement decides whether it gets a story
(`.github/instructions/storybook.instructions.md` → Scope).

## 3. Decide flat file vs folder

One file → flat `ComponentName.tsx`. Any sibling file (css module, utils,
test, story, types, child component) → kebab-case folder. See
`copilot-instructions.md` → File placement.

## 4. Create the files

Typical set; create only what's needed:

```
ComponentName.tsx
componentName.module.css        styling.instructions.md
componentName.utils.ts          pure derive/format/sort logic, keeps the component thin
componentName.utils.test.ts     when utils hold non-trivial rules (testing.instructions.md)
componentName.types.ts          only when types are shared with child components
ComponentName.stories.tsx       always for src/components (storybook.instructions.md)
componentName.mock.ts           typed story data (storybook.instructions.md)
```

Keep data-fetching in the page and pass data down, so the component stays
pure and storyable.

## 5. Verify

Run the definition of done from `AGENTS.md`. The storybook project renders
the new story with a11y checks; fix violations, don't disable rules. Report
what was tested and what needs manual verification.
