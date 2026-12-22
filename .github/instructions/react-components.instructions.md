---
name: React components
description: Conventions for writing React components in this repo
applyTo: "src/**/*.tsx"
---

# React component conventions

Applies to every `.tsx` file (components, pages, layouts, hooks that return JSX).
Cross-cutting rules (naming, file separation, constants, map lookups) are in
`.github/copilot-instructions.md`.

## Component shape

- **Use arrow function syntax**, never the `function` keyword for components.

  ```tsx
  // Good
  export const EnvironmentCard = (props: EnvironmentCardProps) => { ... }

  // Avoid
  export function EnvironmentCard(props: EnvironmentCardProps) { ... }
  ```

- **Prefer not to destructure props in the argument list.** Destructure inside
  the function body instead. Destructuring one or two props in the signature
  is tolerated for tiny components, but the default is the body.

  ```tsx
  // Good
  export const EnvironmentCard = (props: EnvironmentCardProps) => {
    const { environment, publicComponents } = props
    ...
  }

  // Avoid
  export const EnvironmentCard = ({ environment, publicComponents }: EnvironmentCardProps) => { ... }
  ```

- **Do not type components with `FunctionComponent`/`FC`.** Type the props
  directly on the parameter instead.

  ```tsx
  // Good
  const EnvironmentCard = (props: EnvironmentCardProps) => { ... }

  // Avoid
  const EnvironmentCard: FunctionComponent<EnvironmentCardProps> = (props) => { ... }
  ```

- **One component per file.** Create a new file for each component.

  Exception: a small helper component used **only** by one other component in the
  same file can stay inline. Don't split it into its own file just to satisfy the
  rule — only extract once it's reused elsewhere or grows large enough to stand
  on its own.

## Responsibilities and composition

- **A component either orchestrates or renders.** Pages and container
  components fetch data, hold state and handle actions; presentational
  components take data via props and render it. Don't mix the two in one
  component — the presentational half is what gets a story and a simple
  test.
- **Compose with `children`/slots instead of variant props.** If a prop only
  exists to switch between two renderings (`showHeader`, `variant="compact"`
  that changes structure), prefer letting the caller compose the pieces, or
  two small components. Variant props are fine for *styling* differences.
- **No prop drilling past ~2 levels.** If a value is handed through
  components that don't use it, either colocate the state closer to where
  it's used, pass the already-rendered element as `children`, or (rarely) use
  context.
- **Keep hooks and logic out of JSX.** Derive values and handlers above the
  `return`; move anything non-trivial into a `use…` hook or a `*.utils.ts`
  function with a name that says what it computes.

## File names

- Name the file after the component in PascalCase: `EnvironmentCard.tsx`,
  `EnvironmentCard.stories.tsx`, `EnvironmentCard.test.tsx`.
- **Do not create new `index.tsx` components** — they are hard to search for.
  Existing `index.tsx` files are legacy; rename them only when you are already
  changing that component substantially (legacy policy: `AGENTS.md`).
- No `dev.tsx` / `integration.tsx` sandboxes (why and what to do with
  existing ones: `AGENTS.md` → Architecture notes).

## Markup

- Use **semantic HTML** as much as possible (e.g. `<button>`, `<nav>`,
  `<section>`, `<ul>`/`<li>`) instead of generic `<div>`/`<span>` where a
  meaningful element exists. Clickable text must be a `<button>` (or
  `Typography as="button"`), never an `onClick` on a `<span>`/`<div>`; bare
  buttons are reset globally, see `styling.instructions.md` → Semantic
  buttons.

- **Wrap text in the `Typography` component** (EDS) rather than writing bare
  text or using raw HTML text elements.

- **Use the `as` prop to render the right semantic element.** `Typography`'s
  `variant` controls the visual style; `as` controls the tag. Set `as` when the
  default element isn't the semantically correct one.

  ```tsx
  // Good — looks like an h4, but is an <h2> in the document outline
  <Typography variant="h4" as="h2">Configuration</Typography>

  // Good — a paragraph of copy
  <Typography>Network and identity details for this cluster.</Typography>

  // Avoid — bare text / non-semantic markup
  <div>Configuration</div>
  ```

## Class names

- Style with a co-located `*.module.css` file (see
  `styling.instructions.md`); don't add new BEM `style.css` files.
- Prefer a **simple string** when possible.
- When combining multiple classes or conditional/variable classes, **use `clsx`**.
  Do not build class strings with template literals.

  ```tsx
  // Good
  <div className={styles.environmentCard} />
  <div className={clsx('wrapper', styles.environmentCard)} />

  // Avoid
  <div className={`wrapper ${styles.environmentCard}`} />
  ```

## Data and errors

- Data fetching, async state and the toast-vs-inline feedback rules are
  defined in `AGENTS.md` → "Error handling is centralised". Follow them; the
  short version is: `AsyncResource` for query state, toast only for
  confirmations the user can safely miss.

## Deprecated components

Do not use these in new code, even though existing usages remain. This list
is the single source for component deprecations; `@deprecated` JSDoc on the
component must agree with it.

- `Alert` (`src/components/alert`) → `Banner` (`src/components/banner`)
- `ScrimPopup` (`src/components/scrim-popup`) → `Dialog` (`src/components/dialog`)
