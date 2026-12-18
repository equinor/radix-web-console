---
name: Storybook
description: How to write stories and mock data for reusable components
applyTo: "**/*.stories.tsx, **/*.mock.ts"
---

# Storybook conventions

Full guidance lives in `src/storybook/Guidelines.mdx` and the review
checklist in `src/storybook/Checklist.mdx`; read them when creating or
migrating a component. Every story is also run as a headless Chromium test
with a11y checks (`npx vitest run --project storybook`). Rendering and interaction
failures fail CI; a11y violations are currently report-only (`a11y.test: 'todo'`
in `.storybook/preview.tsx`) and must be checked separately.

## Scope

- Only **reusable components under `src/components`** get stories.
  Page-local components (`src/pages/**/components`) do not; cover those with
  component tests.
- A component earns a story when its output is a pure function of its props.
  If it fetches data, reads the router or needs auth context, split out a
  presentational part that can be storied, or skip Storybook for it.
- Stories are also what replaces a legacy `dev.tsx` sandbox (`AGENTS.md` →
  Architecture notes).

## Files

- Co-locate the story with the component and share its name:
  `EnvironmentCard.tsx` → `EnvironmentCard.stories.tsx`.
- Mock data goes in a co-located `*.mock.ts` file named after the component
  in camelCase (`environmentCard.mock.ts`), **typed against the generated API
  models** in `src/store/*-api.ts` so stories break when the contract changes.

## Writing stories

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { PipelineJobsTable } from './PipelineJobsTable'
import { mockedJobs } from './pipelineJobsTable.mock'

/** One-line description of the component; renders in the Docs tab. */
const meta = {
  title: 'Data Display/Pipeline Jobs Table',
  component: PipelineJobsTable,
  tags: ['autodocs'],
  args: { appName: 'radix-web-console', jobs: mockedJobs },
} satisfies Meta<typeof PipelineJobsTable>

export default meta
type Story = StoryObj<typeof meta>

/** No jobs yet — prompts the user to push to GitHub to trigger one. */
export const Empty: Story = { args: { jobs: [] } }
```

- `title` decides the category: `Primitives/…`, `Data Display/…`, `Domain/…`
  or `Overlays/…` (see Guidelines for definitions).
- Always set `tags: ['autodocs']` and add a one-line JSDoc above `meta` and
  above any non-obvious story; these render as documentation.
- **Cover edge cases, not just the happy path**: `Empty`, `Loading`, `Error`,
  `LongContent`, `Truncated`. These surface the bugs the default view hides.
- Drive variants through `args`; reserve `render` for composition.
- Put interactions in a `play()` function instead of a separate test when the
  behaviour is visual.
- For compound components, register subcomponents under `subcomponents`,
  export them, and hide story-wired props (`open`, `onClose`, `children`) from
  controls with `argTypes: { prop: { control: false } }`.
- Keep a11y green: fix violations, don't disable the rule.
