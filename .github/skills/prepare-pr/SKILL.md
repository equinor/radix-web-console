---
name: prepare-pr
description: Run the definition of done and draft a pull request title and description (as copyable markdown) following the repo PR template and Conventional Commits. Use when asked to prepare, draft or describe a PR, or when finishing a change. Never opens, edits or closes PRs.
argument-hint: "[issue number or short summary]"
---

# Prepare a pull request

**Pull requests are a human action** (`AGENTS.md` → Git and PR conventions).
You never create, edit, label, close or merge a PR, via CLI, API or MCP.
Your output is a draft the user reviews and pastes in themselves.

## 1. Definition of done

Run the three commands from `AGENTS.md` → Definition of done. All green
before writing anything.

## 2. Diff hygiene

```
git status --short
git --no-pager diff --stat "$(git merge-base master HEAD)"
git --no-pager diff "$(git merge-base master HEAD)"
# Inspect untracked files listed by git status separately.
```

Check the diff against `AGENTS.md` → "Things to never do" and the legacy
markers in the `migrate-legacy-component` skill. Nothing forbidden, nothing
unrelated.

## 3. Branch and title

Branch and commit conventions: `AGENTS.md` → Git and PR conventions. The PR
title must be a Conventional Commit too — PRs are normally squash-merged
with the PR title as the commit message, which drives the changelog.
Imperative mood, no trailing period, ≤ 72 characters.

## 4. Draft the description

Use `.github/PULL_REQUEST_TEMPLATE.md` verbatim as the structure. Keep it
**short enough to read in under a minute** — aim for ≤ 25 lines of prose,
bullets over paragraphs, don't restate the diff.

- **Description** — what and why, 1–3 sentences; `Closes #123` if applicable.
- **Changes** — bullets under `Added` / `Changed` / `Fixed` / `Removed`;
  delete empty groups; skip mechanical noise.
- **Screenshots / video** — you cannot attach media; leave a clear
  `TODO: before/after screenshot of <page>` for the author.
- **Tested** — tick only the commands you actually ran; one line each for
  tests/stories added and manual steps performed.
- **Needs manual verification** — concrete reviewer steps for what tests
  don't cover. `None` only if truly nothing.

Be specific: "ran unit tests" is not a test description;
"added `keyVault.utils.test.ts` covering expired and missing certificates" is.

## 5. Hand it over

In your reply, give the user:

1. `git push -u origin <branch>` if not yet pushed (pushing is fine).
2. The PR **title** on its own line.
3. The PR **body** in a single fenced ` ```md ` block.
4. Any `TODO`s left in the body.

Then stop.
