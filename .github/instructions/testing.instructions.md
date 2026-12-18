---
name: Testing
description: What to test, at which level, and how to name and structure tests
applyTo: "**/*.test.ts, **/*.test.tsx"
---

# Testing conventions

Tests run with Vitest in the `unit` project (jsdom, Testing Library). Run
them with `npx vitest run --project unit`, or the full suite with
`npm run test:no-watch`. Storybook stories are also executed as browser
tests; see `storybook.instructions.md`.

## What to test

- **Test behavior and risk, not every function or component.** Prioritize
  permissions, secrets, destructive actions, registration, configuration, and
  deployments. Add regression tests for meaningful bugs; do not pursue a
  coverage target or add tests solely to cover trivial code.
- **Choose the most useful test level.** Use unit tests for non-trivial domain
  rules and boundaries, component tests for meaningful interactions and error
  states, and a few integration tests for critical flows and recovery. Avoid
  duplicating the same behavior at every level.
- Test pure logic in its `*.utils.test.ts` file where practical. Component
  tests should focus on user-visible behavior and integration rather than
  repeating utility test cases.
- **Test important asynchronous behavior** such as failure, retry, and
  completion when it affects users or resource usage. Assert implementation
  details only when they are important contracts, such as stopping polling.
- Static content, simple mappings, and CSS-only changes generally do not need
  new unit tests; use a Storybook story for visual states of reusable
  components.
- Clean up duplicate or brittle tests opportunistically when working in an
  area; do not add tests retroactively solely for coverage. State what was
  tested and what needs manual verification in the PR.

## How to test

- **Mock external boundaries**, such as APIs, rather than routinely mocking
  every internal hook or child component. Prefer observable behavior and
  deterministic tests over implementation-specific assertions.
- Type fixtures against the generated API models in `src/store/*-api.ts` so
  tests break when the backend contract changes.
- Tests must pass in any time zone (CI is UTC, developers are CET). When
  asserting a local-time string, pin the zone at the top of the test file
  with `process.env.TZ = 'Europe/Oslo'` before any `Date` is created (see
  `src/components/time/index.test.tsx`), and prefer `vi.setSystemTime` or
  fixed timestamps over "now".

## Structure and naming

- **One behaviour per test.** Don't bundle assertions about values that are
  derived independently into a single test — especially not under a name that
  implies they are connected. If a function derives several unrelated outputs
  from its input, cover each in its own test so a failure points at one cause.

  ```ts
  // Avoid — the name implies orphan status causes "not-built-yet", but these
  // three outputs are unrelated and just happen to share one input object.
  it('flags an orphaned environment with no deployment as not-built-yet', () => {
    const props = getEnvironmentCardProps(app, environment)
    expect(props.environment.isOrphan).toBe(true)
    expect(props.activeDeployment).toBeUndefined()
    expect(props.buildSource).toEqual({ kind: 'not-built-yet', branchMapping: 'main' })
  })

  // Good — each test names the single output and the input that drives it.
  it('derives isOrphan from an Orphan environment status', () => { ... })
  it('has no active deployment when the environment has none', () => { ... })
  it('builds a not-built-yet source from a branch mapping without a deployment', () => { ... })
  ```

- **Many inputs, same behaviour → `it.each`, not a loop inside one `it`.**
  Table-driven tests are the right shape for "20 variants of the same
  thing" (formatting, parsing, edge values). Use `it.each(table)('… $input
  → $expected', …)` so every row is its own named test: all failing rows
  are reported, not just the first, and the name tells you which input
  broke. A `forEach`/`map` with `expect` inside a single `it` stops at the
  first failure and hides the rest.

- **Name a test after the behaviour it verifies**, stating the input condition
  and the expected result. A reader should understand what broke from the test
  name alone, without reading the body.
- File naming follows the source: `keyVault.utils.test.ts` for
  `keyVault.utils.ts`, `EnvironmentCard.test.tsx` for `EnvironmentCard.tsx`.
