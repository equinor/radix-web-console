---
name: regenerate-api
description: Regenerate an RTK Query client from a Radix backend OpenAPI spec (radix, cost, log, scan, service-now), review the diff and report type breakages. Use when a task needs a backend field or endpoint that the generated client lacks, or when asked to update/regenerate the API.
argument-hint: "<radix|cost|log|scan|service-now> [swagger URL override]"
---

# Regenerate an API client

Background (which files are generated, where the swagger comes from, why
you must ask first, and the no-cache-tags rule) is in `AGENTS.md` →
Architecture notes. Read it before running anything.

## 1. Confirm before running

Ask the user, stating:

- which API: `npm run apigen:<radix|cost|log|scan|service-now>`
- which swagger: the default dev-cluster one, or an override such as
  `OVERRIDE_RADIX_API_SWAGGER_URL=http://localhost:3002/swaggerui/swagger.json npm run apigen:radix`
- why: which field or endpoint the task needs

## 2. Run and inspect

```
git status --short src/store           # must be clean first
npm run apigen:<api>
git --no-pager diff --stat src/store
git --no-pager diff src/store/<api>-api.ts
```

Summarise the diff in three buckets — **added**, **changed**, **removed** —
and call out anything unrelated to the task.

## 3. Check for breakages — report, don't fix

```
npx tsc --noEmit
```

List every error with file, line and the API change that caused it. **Do
not fix call sites automatically**; the user decides whether to adapt,
revert, or pick a different swagger.

## 4. If the user accepts

Keep the generated file untouched. Only then change frontend code, limited
to what the user agreed. Run the definition of done from `AGENTS.md`.

## 5. Commit

Commit the regenerated client separately when practical:
`chore(api): regenerate <api> client`, then the feature commit.
