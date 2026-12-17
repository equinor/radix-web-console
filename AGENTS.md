# Radix Web Console — agent guide

Web frontend for [Radix](https://www.radix.equinor.com), Equinor's application
platform, served at <https://console.radix.equinor.com/> (plus one console per
cluster, e.g. `console.dev.radix.equinor.com`). Users register applications,
inspect environments/deployments/jobs, manage secrets and config, and trigger
pipelines. Talks to several Radix backend APIs via generated RTK Query clients.

This file is the canonical, up-to-date description of the repo for both humans
and AI agents. Coding conventions live in
[`.github/copilot-instructions.md`](.github/copilot-instructions.md) and
`.github/instructions/`. Where `README.md` or `src/components/README.md`
disagree with this file (they still mention Create React App, Jest, ESLint,
BEM `style.css` and folders that no longer exist), **this file wins**.

## Stack

- React 19, TypeScript (strict), Vite, React Router 7
- Redux Toolkit + RTK Query, clients **generated** from OpenAPI
- Equinor Design System (`@equinor/eds-core-react`, `@equinor/eds-tokens`)
- Auth: MSAL (`@azure/msal-react`) against Entra ID
- Styling: CSS modules (`*.module.css`) + EDS CSS variables
- Tests: Vitest (two projects, see below), Testing Library, Storybook test runner via Playwright
- Lint/format: Biome (2-space, single quotes, no semicolons, 120 cols)
- Node ≥ 24, npm

## Commands

| Task | Command |
| --- | --- |
| Dev server | `npm run dev` (see `README.md` for which backend to point at) |
| Lint + typecheck | `npm run lint` (`biome check && tsc`) |
| Auto-fix lint | `npm run lint-fix` |
| All tests, once | `npm run test:no-watch` |
| Unit tests only | `npx vitest run --project unit` |
| Storybook tests only | `npx vitest run --project storybook` (needs `npx playwright install chromium`) |
| Production build | `npm run build` |
| Storybook | `npm run storybook` |
| Dependency checks | `npm run deps` (license check + knip) |
| Regenerate API clients | `npm run apigen:<radix\|cost\|log\|scan\|service-now>` — **ask before running**, see below |

### Definition of done

Before declaring a task finished, run and get green:

1. `npm run lint`
2. `npm run test:no-watch`
3. `npm run build`

The test run includes the `storybook` project, which renders every
`*.stories.tsx` in headless Chromium with a11y checks. A failing story is a
real failure, not noise.

## Repository layout

```
src/
  index.ts            entry; picks default / dev-component / dev-integration root
  init/               app bootstrap, MSAL config, dev sandbox entries
  router/             routes.ts (route table), router.tsx, route utils
  pages/              one folder per page; page-local components in pages/<page>/components
  components/         generic, reusable UI (only when truly reusable)
  containers/         legacy: connected wrappers, being phased out
  layouts/            app shell layouts
  domain/             pure domain logic (types/utils/consts), framework-free
  hooks/              generic React hooks
  store/              RTK store, generated *-api.ts clients, configs/ for codegen
  utils/              standalone helpers by area of concern
  style/              global CSS (ITCSS-ish) and EDS tokens; imported once via style.css
  storybook/          shared Storybook helpers
.storybook/           Storybook config (main.ts, preview.tsx, RouterDecorator)
public/config/        local runtime config for `npm run dev` (git-ignored)
charts/               Helm chart; Dockerfile serves the build via nginx
```

## Architecture notes agents get wrong

- **Generated API clients are never hand-edited.** `src/store/radix-api.ts`,
  `cost-api.ts`, `log-api.ts`, `scan-api.ts` and `service-now-api.ts` are
  output of `@rtk-query/codegen-openapi` driven by `src/store/configs/*.cts`,
  and are excluded from Biome. (`uptime-api.ts` and `ms-graph-api.ts` are
  small hand-written exceptions.) Codegen fetches the swagger from the
  **live dev cluster** (the `qa` environment of each API on
  `dev.radix.equinor.com`), so it can produce unrelated diffs. Ask the user before
  running `npm run apigen:*`; never run it as a side effect of another task.
- **No RTK Query cache tags.** Codegen runs without the `tag` option, so there
  are no `providesTags`/`invalidatesTags`. After a mutation, refresh affected
  data explicitly with the endpoint's `useLazy…Query` trigger or `refetch()`
  (see e.g. `refreshApps` in `src/components/create-application/index.tsx`).
  Do not introduce tag-based invalidation in isolated spots.
- **Runtime config, not build-time env.** Settings come from
  `window.injectEnv` (templated by `src/inject-env-template.js` via `envsubst`
  in the container) and are read through `src/utils/config`. Never read
  `import.meta.env` for runtime values and never hard-code cluster URLs.
- **Auth is MSAL; all API calls go through the store.** Every `createApi`
  base query in `src/store/configs/index.ts` attaches a bearer token via
  `prepareHeaders` → `acquireAccessToken`. Add endpoints to the existing
  `*StoreApi` instances; don't add ad-hoc `fetch` calls that bypass them.
- **Routes live in `src/router/routes.ts`.** Add new pages there and build
  URLs with the helpers in `src/router/routes.utils.ts` / `src/utils/routing.ts`,
  not with string concatenation.
- **Error handling is centralised — and toasts are not the default.**
  Render query results through `AsyncResource` (`src/components/async-resource`),
  which shows loading and error states inline using `getFetchErrorData` from
  `src/store/utils/parse-errors.ts`. Don't hand-roll `try/catch` +
  `console.error` or inspect `error.status` yourself; extend
  `getFetchErrorData` if a case is missing.
  For user actions, pick the feedback surface by consequence:
  - **Toast** (`successToast`/`handlePromiseWithToast` in
    `src/components/global-top-nav/styled-toaster.tsx`) only for low-priority
    confirmation of a completed action, where missing the message is fine
    ("Secret saved", "Job restarted").
  - **Inline, next to the field** for validation and form errors — never a
    toast.
  - **Persistent inline error / `Banner variant="danger"`** for failed
    mutations the user must react to (couldn't save, couldn't delete,
    permission denied). The message must stay until the user has dealt with
    it. (`Alert` in `src/components/alert` is `@deprecated` — use `Banner`.)
  - Expired sessions are already handled by `getFetchErrorData` (redirect to
    the session-expired page) — don't duplicate that.
  The codebase historically over-uses `handlePromiseWithToast`; follow the
  rules above for new code and don't copy the toast-for-everything pattern.
  Rule of thumb: toasts interrupt, inline feedback informs.
- **`dev.tsx` sandboxes are deprecated — never create one.** Files named
  `dev.tsx` / `integration.tsx` under `src/components` or `src/pages` are
  auto-mounted at `/dev-component/*` / `/dev-integration/*`. We are removing
  them: when you touch a folder that has one, check whether it shows anything
  valuable; if so, turn it into a Storybook story, then delete the `dev.tsx`.
- **Storybook is only for reusable components in `src/components`.**
  Page-local components under `src/pages/**/components` are not storied;
  cover them with component tests instead.
- **Tests must not depend on the machine's time zone.** CI runs in UTC and
  developers are in CET. If a test asserts a local-time string, pin the zone
  inside that test file (`process.env.TZ = 'Europe/Oslo'` before any `Date`
  is created, see `src/components/time/index.test.tsx`) or format the
  expected value with the same library the component uses. Never fix it by
  setting `TZ` in CI or npm scripts.

## Legacy code policy

Older code uses BEM `style.css`, default-exported `index.tsx` components and
`src/containers`. When you are already changing such a file substantially,
migrate it to the current conventions in the same change. Do **not** do
drive-by refactors of files you are not otherwise touching, and do not mix a
migration into an unrelated bug-fix PR.

## Git and PR conventions

- Default branch: `master`. PRs target `master`.
- Branch names: `feat/<short-description>` for new or renewed functionality,
  `fix/<short-description>` for bug fixes, `chore/<short-description>` for
  maintenance such as dependency updates.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org):
  `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `perf:`, `ci:`.
  The type drives the generated changelog (`cliff.toml`), so pick it honestly.
- Releases are automated: merging to `master` opens a release PR that bumps
  `version.txt`, `CHANGELOG.md` and the Helm chart. **Never edit those
  manually.**
- Keep PRs focused. State in the description what was tested and what needs
  manual verification. Keep descriptions short — nobody reads a long one.
- **Pull requests are a human action.** Agents never open, edit, label,
  close or merge PRs, and never change a PR title or body (no `gh pr create`
  / `gh pr edit` / MCP equivalents). Pushing a branch is fine. Deliver the
  suggested title and body as copyable markdown for the user to review and
  paste (see the `prepare-pr` skill).

## Things to never do

- Commit anything under `public/config/`, `build/`, `coverage/` or
  `storybook-static/`.
- Edit generated `src/store/*-api.ts` files by hand.
- Run `npm run apigen:*` without explicit approval.
- Touch `version.txt`, `CHANGELOG.md` or `charts/**/Chart.yaml` versions.
- Add new ESLint/Prettier config; Biome is the only linter/formatter.
- Open, edit, close or merge a pull request — hand the text to the user.
