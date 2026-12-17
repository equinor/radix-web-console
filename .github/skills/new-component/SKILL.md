---
name: new-component
description: Scaffold a new React component the Radix Web Console way (placement, file naming, CSS module, story, test). Use when asked to create, add or scaffold a component, card, list, table, form or dialog.
argument-hint: "<ComponentName> [page it belongs to]"
---

# New component

Follow `.github/copilot-instructions.md` and
`.github/instructions/react-components.instructions.md`; this skill only
sequences the decisions.

## 1. Decide where it lives

Ask yourself (and the user if unclear): *is this generic and reusable, or does
it belong to one page?*

| Answer | Location | Gets a story? |
| --- | --- | --- |
| Reusable UI | `src/components/<kebab-name>/` | **Yes** |
| Used by one page only | `src/pages/<page>/components/` | No — component test if it has logic |

Check `src/components` first: a similar component may already exist. Prefer
extending it over adding a near-duplicate. Check for `@deprecated` tags.

## 2. Decide flat file vs folder

- One file → place `ComponentName.tsx` directly in the `components` folder.
- Needs a CSS module, utils, types, test or story → create a kebab-case
  folder `component-name/` holding all of them. Child components used only
  by this one go in `component-name/components/`.

## 3. Create the files

```
ComponentName.tsx               arrow fn, props type in-file, no FC, props destructured in body
componentName.module.css        only if it needs styling; EDS variables only
componentName.types.ts          only if types are shared with child components
componentName.utils.ts          pure logic (derive/format/sort) — keep the component thin
componentName.utils.test.ts     when utils exist and contain non-trivial rules
ComponentName.stories.tsx       always for src/components (see storybook.instructions.md)
componentName.mock.ts           typed against src/store/*-api.ts models, for the story
```

Component skeleton:

```tsx
import { Typography } from '@equinor/eds-core-react'
import styles from './componentName.module.css'

export interface ComponentNameProps {
  readonly title: string
}

export const ComponentName = (props: ComponentNameProps) => {
  const { title } = props

  return (
    <section className={styles.componentName}>
      <Typography variant="h4" as="h2">
        {title}
      </Typography>
    </section>
  )
}
```

Rules that matter most here:

- Semantic HTML; all text inside `Typography` with the right `as`.
- `clsx` for conditional classes, never template strings.
- Data comes in via props. If the component needs to fetch, put the hook in
  the page and pass data down so the component stays storyable.
- Render async state via `AsyncResource`; pick feedback surface per the
  toast/inline rules in `AGENTS.md`.
- **Never** create `dev.tsx` / `integration.tsx`.

## 4. Story (src/components only)

Cover `Default` plus the edge cases that apply: `Empty`, `Loading`, `Error`,
`LongContent`, `Truncated`. Pick the right `title` category
(`Primitives`, `Data Display`, `Domain`, `Overlays`).

## 5. Verify

```
npm run lint
npm run test:no-watch
```

The storybook project renders the new story with a11y checks; fix violations
rather than disabling rules. Report what was tested and what needs manual
verification.
