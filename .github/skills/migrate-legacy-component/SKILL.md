---
name: migrate-legacy-component
description: Migrate a legacy component (index.tsx, BEM style.css, dev.tsx sandbox, FC typing) to current conventions, one component per PR. Use when asked to modernise, migrate, clean up or convert an old component, or when substantially changing a legacy component anyway.
argument-hint: "<path to legacy component folder>"
---

# Migrate a legacy component

Legacy markers: `index.tsx` entry, `style.css` with BEM classes,
`FunctionComponent`/`FC` typing, `function` components, props destructured in
the signature, a `dev.tsx` sandbox, default export of a component.

**Scope: one component (plus the child components only it uses) per PR.** Do
not mix migration with a feature or bug fix; if you are fixing a bug in a
legacy file, fix the bug first in its own PR unless the user says otherwise.

## 1. Inventory

List what the folder contains and who imports it:

```
ls src/components/<name>
grep -rn "components/<name>" src --include=*.ts --include=*.tsx
```

Note: default vs named export, whether a story exists, whether a `dev.tsx`
exists, and which CSS classes `style.css` defines.

## 2. Rename and retype

1. `index.tsx` → `ComponentName.tsx` (PascalCase). Use `git mv` so history
   follows.
2. Convert to an arrow function, drop `FC`, type props on the parameter,
   destructure in the body.
3. Keep the export style the importers expect, or update every importer in
   the same PR. Pages/layouts referenced from `src/router/routes.ts` use
   default exports; reusable components generally use named exports.
4. Move shared types to `componentName.types.ts`, pure helpers to
   `componentName.utils.ts`, constants to `componentName.const.ts`.

## 3. CSS: `style.css` → `componentName.module.css`

- Convert each BEM selector (`.component-name__element--modifier`) to a
  camelCase module class (`.elementModifier`) and reference it as
  `styles.elementModifier`.
- Replace hard-coded colours/spacing with `--eds_*` variables from
  `src/style/eds-tokens.css`.
- Remove the `import './style.css'` and delete the file once nothing else
  references its classes (`grep -rn "component-name__" src`).
- Global utility classes from `src/style/` (`grid`, `panel`, `o-layout-*`)
  may stay as plain strings.

## 4. `dev.tsx`: harvest, then delete

1. Read it. Does it show a state or interaction not covered by a story
   (e.g. a scrim open, an error variant, a long list)?
2. If yes **and** the component is under `src/components`, port that state
   into `ComponentName.stories.tsx` with a typed `*.mock.ts`.
3. If the component is page-local, port anything valuable into a component
   test instead.
4. Delete `dev.tsx`. Never keep or create one.

## 5. Story and tests

- `src/components`: ensure `ComponentName.stories.tsx` exists with `Default`
  and relevant edge cases (`storybook.instructions.md`).
- Add/adjust tests only for behaviour that was previously untested and
  matters (`testing.instructions.md`). Don't write tests that restate JSX.

## 6. Verify and describe

```
npm run lint
npm run test:no-watch
npm run build
```

Visually compare before/after (Storybook or dev server) — a migration must
be pixel-neutral unless the user asked for changes. In the PR, list the
migration steps performed and state that no behaviour changed; attach
before/after screenshots.
