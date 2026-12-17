---
name: prepare-pr
description: Run the definition of done and draft a pull request title and description (as copyable markdown) following the repo PR template and Conventional Commits. Use when asked to prepare, draft or describe a PR, or when finishing a change. Never opens, edits or closes PRs.
argument-hint: "[issue number or short summary]"
---

# Prepare a pull request

**Pull requests are a human action.** You never run `gh pr create`,
`gh pr edit`, `gh pr close`, `gh pr merge` or equivalent API/MCP calls, and
you never change a PR's title or body. Your output is a draft the user
reviews and pastes in themselves.

## 1. Run the definition of done

All three must be green; fix failures before writing the PR.

```
npm run lint
npm run test:no-watch
npm run build
```

Then check the diff for things that must not be committed:

```
git status --short
git --no-pager diff --stat master...HEAD
```

- Nothing under `public/config/`, `build/`, `coverage/`, `storybook-static/`.
- No manual edits to `version.txt`, `CHANGELOG.md`, `charts/**/Chart.yaml`.
- No hand edits to generated `src/store/*-api.ts` (regeneration via
  `regenerate-api` is fine, in its own commit).
- No new `dev.tsx`, `style.css`, `index.tsx` components or `Alert` usages.

## 2. Branch and commits

- Branch name: `feat/<short-description>`, `fix/<short-description>` or
  `chore/<short-description>`.
- Commits follow Conventional Commits. The PR **title** must too, because
  PRs are normally squash-merged with the PR title as the commit message,
  which drives the changelog (`cliff.toml`):
  `feat: …`, `fix: …`, `chore: …`, `docs: …`, `refactor: …`, `test: …`,
  `perf: …`, `ci: …`. Optional scope, e.g. `fix(log): …`. Imperative mood,
  no trailing period, ≤ 72 characters.

## 3. Draft the description

Use `.github/PULL_REQUEST_TEMPLATE.md` verbatim as the structure, and keep
the whole thing **short enough to read in under a minute** — a long PR
description is skipped, not read. Aim for ≤ 25 lines of prose; bullets over
paragraphs; no restating the diff.

- **Description** — what and why, 1–3 sentences. Link the issue
  (`Closes #123`).
- **Changes** — bullets grouped under `Added` / `Changed` / `Fixed` /
  `Removed`; delete empty groups. One bullet per user-visible or
  architecturally relevant change; skip mechanical noise.
- **Screenshots / video** — mandatory for any visible UI change. You cannot
  attach media; leave a clear `TODO: before/after screenshot of <page>` for
  the author.
- **Tested** — tick only the DoD commands you actually ran; one line each
  for tests/stories added and manual steps performed.
- **Needs manual verification** — concrete reviewer steps for what tests
  don't cover (real cluster data, permissions, auth, timing). `None` only if
  truly nothing.

Be honest and specific: "ran unit tests" is not a test description;
"added `keyVault.utils.test.ts` covering expired and missing certificates"
is.

## 4. Hand it over

Give the user, in your reply:

1. A suggested branch name (if the branch isn't pushed yet) and the
   `git push -u origin <branch>` command — pushing is fine; opening the PR
   is not.
2. The PR **title** on its own line.
3. The PR **body** in a single fenced ` ```md ` block so it can be copied in
   one go.
4. A short list of any `TODO`s left in the body (screenshots, unverified
   steps).

Then stop. Do not open, edit, label, assign, close or merge the PR.
