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

### 1. Correctness

- Unhandled states: a query result rendered without `AsyncResource`, or a
  component that assumes data is present, non-empty or well-formed.
- Lookup maps indexed with backend values without a fallback
  (`StatusMap[status]` with no `?? StatusMap.Default`).
- Mutations without a refresh of affected data — this store has **no RTK
  Query cache tags**, so the UI stays stale unless a `useLazy…Query` trigger
  or `refetch()` is called.
- Date/time logic that depends on the machine time zone, or tests asserting
  local-time strings without pinning `process.env.TZ`.
- Polling left on for data that doesn't change, or `skip` conditions missing
  when params are undefined.
- Feedback surface wrong for the consequence: a failure the user must act on
  shown only as a toast, or validation errors not next to the field.

### 2. Security and safety

- Secrets, tokens or cluster-specific URLs hard-coded instead of coming from
  `src/utils/config` / runtime config.
- `dangerouslySetInnerHTML`, `eval`, or building URLs/HTML from untrusted
  backend strings without escaping.
- Fetch calls that bypass the store's authenticated base queries.
- Destructive actions (delete app, regenerate secret, stop job) without a
  confirmation step or without a clear persistent result message.
- Hand edits to generated `src/store/*-api.ts`, or to `version.txt`,
  `CHANGELOG.md`, chart versions.

### 3. Repo conventions

Flag only when clearly violated in **new or substantially rewritten** code;
untouched legacy lines are out of scope.

- New `dev.tsx` / `integration.tsx`, new `index.tsx` components, new BEM
  `style.css`, or new usages of `@deprecated` components (`Alert` → `Banner`).
- Components placed in `src/components` that are only used by one page, or
  a page-local component with a Storybook story.
- Multi-file component not grouped in its own folder; `.ts` file starting
  with an uppercase letter or `.tsx` with lowercase.
- Bare text or raw `<h1>`–`<h6>`/`<p>` instead of `Typography` with the
  right `as`; `<div>`/`<span>` where a semantic element exists.
- Class strings built with template literals instead of `clsx`; hard-coded
  colours/spacing where an `--eds_*` token exists.
- Tests that loop `expect` inside one `it` instead of `it.each`, or bundle
  unrelated assertions under one name.
- PR title not a Conventional Commit type (`feat:`, `fix:`, `chore:` …) —
  it becomes the squash commit and drives the changelog.
