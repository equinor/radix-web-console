# Copilot instructions

Read [`AGENTS.md`](../AGENTS.md) first: it describes the project, the commands
to run, the architecture gotchas and the definition of done. This file holds
the cross-cutting coding conventions. Rules that only apply to certain file
types live in `.github/instructions/*.instructions.md` and are loaded
automatically when you edit a matching file.

## Naming

- **Start `.ts` filenames with a lowercase letter and `.tsx` filenames with an
  uppercase letter**, including test files. Use `.ts` when the file does not
  contain JSX; use `.tsx` only when JSX is needed.

- **Function names must be self-explanatory.** A reader should understand what a
  function does from its name alone, without reading its body. Prefer a
  descriptive `verbNoun` name that states the action and the result.

  ```ts
  // Good
  const getUserFullName = (user: User) => { ... }

  // Avoid
  const process = (user: User) => { ... }
  ```

- **Prefer descriptive callback parameters** over single letters. In `map`,
  `filter`, `reduce`, etc., name the parameter after what it represents.

  ```ts
  // Good
  components.flatMap((component) => component.replicaList)

  // Avoid
  components.flatMap((c) => c.replicaList)
  ```

## File placement

- If a component is only used by a single page, keep it in that page's local
  `components` folder (`src/pages/<page>/components`).
- Only place a component in `src/components` when it is genuinely generic and
  reusable across many places (this can happen even before it is widely used).
- **A single-file component sits directly in the `components` folder. Once a
  component grows sibling files** (`*.module.css`, `*.utils.ts`, `*.test.ts`,
  `*.stories.tsx`, `*.types.ts`, child components …), **group them in a
  kebab-case folder named after the component** so they don't drown the
  shared folder. Child components used only by it go in a nested
  `components/` folder.

  ```
  src/components/environment-card/
    EnvironmentCard.tsx
    EnvironmentCard.stories.tsx
    environmentCard.module.css
    environmentCard.types.ts
    environmentCard.utils.ts
    environmentCard.utils.test.ts
    components/
      ActiveDeploymentInfo.tsx
      EnvironmentCardSkeleton.tsx
  ```

## File separation

Keep component files clean by splitting supporting code into sibling files:

- `*.types.ts` — TypeScript types and interfaces
- `*.utils.ts` — helper/utility functions
- `*.const.ts` — constants

A component's **own props type** can stay in the component file. Move types to
`*.types.ts` when they are shared across multiple files (e.g. reused by extracted
child components).

## TypeScript types

- Prefer `interface` for object shapes, including component props. Use `type`
  when needed, such as for unions, mapped types and other type expressions.
- Mark properties `readonly` when they should not be reassigned, including
  component props. Use readonly arrays when their contents should not be
  mutated.

## Constants

- Constants live in `*.const.ts`.
- They must be **true constants**: immutable (e.g. `as const`, `readonly`,
  `Object.freeze` where relevant) and named in `UPPERCASE`.

  ```ts
  // Good
  export const DEFAULT_PAGE_SIZE = 25
  export const STATUS_LABELS = { active: 'Active', failed: 'Failed' } as const
  ```

## Map lookups

- **Never index a lookup map/record directly with a value that can be missing
  or comes from the backend.** The type says the entry exists, but at runtime an
  unexpected or `undefined` key resolves to `undefined`, which then breaks code
  downstream. Note that `map[value ?? 'Default']` only guards `undefined` — it
  does **not** protect against an unknown value the map has no entry for. Always
  fall back when the key isn't found.

  ```ts
  // Avoid — only handles undefined; an unknown backend value slips through as undefined
  const meta = StatusMap[status ?? 'Consistent']

  // Good — falls back when the key is missing or not a known value
  const meta = StatusMap[status] ?? StatusMap.Consistent
  ```

## Clean code

The goal is code that explains itself — mainly through small functions with
names that say what they do. Comments are for the *why* that code can't
express (a workaround, a business rule, a non-obvious constraint); if you
need a comment to explain *what* a block does, extract it into a named
function instead.

- **Small functions that do one thing.** When a function has sections, each
  section is a function waiting to be named.
- **Guard clauses, not nesting.** Return early for the empty/invalid/loading
  cases so the main path reads top-to-bottom without indentation.
- **No nested ternaries.** Use early returns, `if`, or a lookup map.

  ```tsx
  // Avoid
  return tags.length === 1 ? <Tag /> : tags.length < 5 ? <TagRow /> : <TagDialog />

  // Good
  if (tags.length === 1) return <Tag />
  if (tags.length < MAX_INLINE_TAGS) return <TagRow />
  return <TagDialog />
  ```

- **No magic numbers or strings.** Name them in `*.const.ts`
  (`MAX_INLINE_TAGS`, `TAG_TRUNCATE_LENGTH`) so the rule is visible and
  changeable in one place.
- **DRY — but only for real duplication.** If the same logic appears twice,
  extract it. Don't unify code that merely looks similar today but changes
  for different reasons.
- **YAGNI.** No props, options, abstractions or config for hypothetical
  future needs. Build what the task needs; generalise when the second use
  arrives.
- **Delete dead code.** Unused exports, unreachable branches and
  commented-out code go; git has the history. `npm run deps` (knip) catches
  unused exports — fix them, don't ignore them.
- **Immutability.** Never mutate props, state, or function parameters;
  spread, `map`, `filter`, `toSorted` instead. Treat everything coming out
  of the store as read-only.
- **Types: narrow, don't assert.** Biome forbids `any`; don't `biome-ignore`
  your way around it. The non-null `!` is allowed but is a smell — prefer a
  guard clause, and when you do use `!`, it must be obvious from the
  surrounding lines why it's safe.
- **~200 lines is a smell, not a limit.** A `.tsx` file growing past it
  usually holds more than one responsibility; look for the component, hook
  or utility that wants out.

## Deprecation

- When marking something `@deprecated`, the JSDoc **must name the replacement**
  and, if it isn't obvious, how to migrate. A bare `@deprecated` is not
  allowed.

  ```ts
  // Good
  /** @deprecated Use the `Banner` component instead to better match EDS. */

  // Avoid
  /** @deprecated */
  ```

- Before reusing a component or helper you find in the codebase, check for a
  `@deprecated` tag and use the replacement it names instead.

## Imports and formatting

- Biome owns formatting and import ordering. Run `npm run lint-fix` instead of
  arranging imports or formatting by hand, and never add `biome-ignore`
  comments to silence a rule you could satisfy.
- Give code room to breathe: use blank lines to separate logical steps, such
  as a guard clause from the following return or a calculation from the
  condition that uses it. Keep closely related statements together; don't add
  blank lines mechanically between every statement.

## Text

- There is no i18n. Write user-facing text in plain English directly in the
  component.
