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

## File names

- Name the file after the component in PascalCase: `EnvironmentCard.tsx`,
  `EnvironmentCard.stories.tsx`, `EnvironmentCard.test.tsx`.
- **Do not create new `index.tsx` components** — they are hard to search for.
  Existing `index.tsx` files are legacy; rename them only when you are already
  changing that component substantially (see the legacy policy in `AGENTS.md`).
- **Never create `dev.tsx` or `integration.tsx` sandboxes.** Use a Storybook
  story (for `src/components`) or a component test instead.

## Markup

- Use **semantic HTML** as much as possible (e.g. `<button>`, `<nav>`,
  `<section>`, `<ul>`/`<li>`) instead of generic `<div>`/`<span>` where a
  meaningful element exists.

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

- Fetch through the generated RTK Query hooks and render query state with
  `AsyncResource`.
- Choose feedback by consequence, not habit: toast only for low-priority
  confirmations the user can safely miss; inline field errors for validation;
  a persistent inline error or `Banner` (`src/components/banner`) for failed
  actions the user must react to. See "Error handling is centralised" in
  `AGENTS.md`.
- **Deprecated components — do not use in new code**, even though existing
  usages remain: `Alert` (`src/components/alert`) → use `Banner`.
