---
name: migrate-legacy-component
description: Migrate a legacy component (index.tsx, BEM style.css, dev.tsx sandbox, FC typing) to current conventions, one component per PR. Use when asked to modernise, migrate, clean up or convert an old component, or when substantially changing a legacy component anyway.
argument-hint: "<path to legacy component folder>"
---

# Migrate a legacy component

Legacy markers: `index.tsx` entry, kebab-case `.tsx` filename, BEM
`style.css`, `FunctionComponent`/`FC`, `function` components, props
destructured in the signature, a `dev.tsx` sandbox, use of a deprecated
component.

Target conventions are defined in `.github/copilot-instructions.md` and
`.github/instructions/*.instructions.md`; the legacy policy (migrate when
touched, no drive-by refactors) is in `AGENTS.md`.

**Scope: one component (plus the child components only it uses) per PR.**
Don't mix migration with a feature or bug fix.

## 1. Inventory

```
ls src/components/<name>
grep -rn "components/<name>" src --include=*.ts --include=*.tsx
```

Note the export style, importers, whether a story or `dev.tsx` exists, which
CSS classes `style.css` defines, and whether it uses a deprecated component
(list in `react-components.instructions.md`). If it does, replacing that is
part of the migration.

## 2. Rename and retype

1. `git mv index.tsx ComponentName.tsx` so history follows.
2. Apply the component-shape rules from `react-components.instructions.md`.
3. Keep the export style importers expect, or update every importer in the
   same PR.
4. Split shared types / pure helpers / constants into sibling files per
   `copilot-instructions.md` → File separation.

## 3. CSS

Convert `style.css` to `componentName.module.css` per the migration safety
guidance in `styling.instructions.md`. Global utility classes from
`src/style/` may stay as plain strings.

## 4. `dev.tsx`: harvest, then delete

Follow the `dev.tsx` rule in `AGENTS.md` → Architecture notes: port any
valuable state into a story or a component test, then delete the file.

## 5. Story and tests

Ensure the story and tests the instructions call for exist. Don't add tests
that restate JSX.

## 6. Verify and describe

Run the definition of done from `AGENTS.md`. Visually compare before/after
(Storybook or dev server) — a migration must be pixel-neutral unless the user
asked for changes. If you noticed a probable bug while migrating, **raise it,
don't silently fix it**; behaviour changes go in their own PR.

Hand over per the `prepare-pr` skill: list the migration steps, describe
which behavior was verified and any unverified differences, and leave a TODO
for before/after screenshots. State that behavior is unchanged only when
verified.
