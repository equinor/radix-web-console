# Code review guide

Instructions for Copilot code review (and a checklist for humans). The
conventions themselves live in `AGENTS.md`, `.github/copilot-instructions.md`
and `.github/instructions/`; this file says what to prioritise and how to
comment.

## How to comment

### Tone

A review is a conversation between colleagues, not a verdict and not a pep
talk. Be kind **and** fair: the author did real work and deserves respect;
they also deserve to hear about real problems, clearly.

- **Say what's good only when it's true and specific.** A well-handled edge
  case or a clean abstraction is worth a sentence. Generic praise
  ("great work!") or praise used to cushion a criticism is noise — skip it.
- **Say what's wrong plainly.** A bug is a bug; don't hedge it into a
  "maybe consider". Be direct about the problem and warm about the person.
- **Ask or suggest where there's a choice; state where there isn't.**
  "Would `Banner` fit better here, since `Alert` is deprecated?" is a
  suggestion. "This will throw when `status` is undefined" is a fact.
- **Explain the why**, briefly, so the comment teaches instead of just
  correcting. Link to `AGENTS.md` or the instructions when a convention is
  involved.
- **Criticise the code, never the author.** No "you forgot", no "obviously",
  no "again". Use "this" and "we".
- **Mark nice-to-haves as such** ("nit:", "optional:", "not blocking:") so
  the author knows what they can skip.
- **Fewer, better comments.** Ten small notes on one PR feel like a pile-on
  even when each is right. Prioritise; let minor things go.

### Signal

- **High signal only.** Comment when you are confident the issue is real and
  matters. Skip anything Biome or `tsc` would catch, pure style preferences,
  and speculative "consider…" remarks.
- Don't summarise what the PR does; the author wrote a description.
- One comment per issue, on the line that causes it, with a concrete
  suggested change when possible.
- Mark severity honestly: a bug users will hit is High; a convention slip is
  Low.
- If the PR is a release PR (`chore(release): …`) or only touches generated
  `src/store/*-api.ts` files, there is nothing to review — say so briefly.

## Priorities, in order

The rules are defined elsewhere; this section says which ones matter most
in a review and where to read them. Don't restate rules here.

### 1. Correctness

**Check for unintended changes in behavior first**, especially in refactors
and migrations. Compare the changed code with its previous behavior,
including edge cases, interactions, errors and visual states. Distinguish
requested changes from regressions; don't assume unchanged behavior without
evidence. Call out meaningful differences and gaps in verification.

Also look for bugs users will hit. Especially the architecture rules in `AGENTS.md` →
"Architecture notes agents get wrong": unhandled async/empty states,
mutations without an explicit refresh (no cache tags), time-zone-dependent
code, polling without `skip`, and the wrong feedback surface for the
consequence (toast vs inline). Also the map-lookup rule in
`.github/copilot-instructions.md`.

### 2. Security and safety

Secrets or cluster URLs hard-coded instead of runtime config; fetches that
bypass the store's authenticated base queries; `dangerouslySetInnerHTML` or
URLs built from untrusted backend strings; destructive actions without a
confirmation and a persistent result; edits to anything in `AGENTS.md` →
"Things to never do".

### 3. Repo conventions

Only in **new or substantially rewritten** code — untouched legacy lines are
out of scope (`AGENTS.md` → Legacy code policy). Check against the file that
owns the rule:

- cross-cutting (naming, placement, clean code, deprecation):
  `.github/copilot-instructions.md`
- components, markup, deprecated components:
  `.github/instructions/react-components.instructions.md`
- CSS: `.github/instructions/styling.instructions.md`
- tests: `.github/instructions/testing.instructions.md`
- stories: `.github/instructions/storybook.instructions.md`
- PR title and branch: `AGENTS.md` → Git and PR conventions
