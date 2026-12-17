---
name: regenerate-api
description: Regenerate an RTK Query client from a Radix backend OpenAPI spec (radix, cost, log, scan, service-now), review the diff and report type breakages. Use when a task needs a backend field or endpoint that the generated client lacks, or when asked to update/regenerate the API.
argument-hint: "<radix|cost|log|scan|service-now> [swagger URL override]"
---

# Regenerate an API client

Generated files (`src/store/radix-api.ts`, `cost-api.ts`, `log-api.ts`,
`scan-api.ts`, `service-now-api.ts`) are **never edited by hand**. They are
produced by `@rtk-query/codegen-openapi` from the configs in
`src/store/configs/*.cts`, which fetch the swagger from the live **dev
cluster** (`…-qa.dev.radix.equinor.com`).

## 1. Confirm before running

Regeneration pulls whatever the dev cluster currently serves, so it can
include unrelated endpoint changes. **Always ask the user before running**
and state:

- which API (`npm run apigen:<radix|cost|log|scan|service-now>`),
- whether to use the default dev-cluster swagger or an override
  (`OVERRIDE_RADIX_API_SWAGGER_URL=… npm run apigen:radix`, e.g. a local
  `radix-api` on `http://localhost:3002/swaggerui/swagger.json`),
- why (which field/endpoint the task needs).

Do not regenerate as a side effect of another task.

## 2. Run and inspect

```
git status --short src/store           # must be clean first
npm run apigen:<api>
git --no-pager diff --stat src/store
git --no-pager diff src/store/<api>-api.ts
```

Summarise the diff for the user in three buckets: **added**
endpoints/fields, **changed** types, **removed** endpoints/fields. Call out
anything unrelated to the task.

## 3. Check for breakages — report, don't fix

```
npx tsc --noEmit
```

List every compile error with file and line, and what changed in the API
that caused it. **Do not fix call sites automatically**; the user decides
whether to adapt the frontend, revert, or pick a different swagger.

## 4. If the user accepts

- Keep the regenerated file as-is (no formatting, no manual tweaks — Biome
  excludes it on purpose).
- Only now change frontend code to use the new field/endpoint, and only the
  parts the user agreed to.
- Remember there are no cache tags: refresh after mutations via
  `useLazy…Query` triggers (`AGENTS.md`).
- Run `npm run lint` and `npm run test:no-watch`.

## 5. Commit

Commit the regenerated client separately from feature code when practical:
`chore(api): regenerate <api> client` followed by `feat: …`.
