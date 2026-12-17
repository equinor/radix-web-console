---
name: add-page-route
description: Add a new page and route to the Radix Web Console (route tree entry, page folder, params, breadcrumb, document title, links). Use when asked to add a page, screen, view or route.
argument-hint: "<page name> <url path> [parent route key]"
---

# Add a page and route

Routing is a single typed tree in `src/router/routes.ts`; React Router config
and the `routes.<key>` URL map are both derived from it. Never hand-write
paths or edit `src/router/router.tsx` for ordinary pages.

## 1. Create the page

```
src/pages/<kebab-name>/
  <PascalName>Page.tsx
  <camelName>Page.module.css      only if needed
  components/                     page-local components (no stories)
```

Page skeleton for a route with params:

```tsx
import AsyncResource from '../../components/async-resource/async-resource'
import { Breadcrumb } from '../../components/breadcrumb'
import { DocumentTitle } from '../../components/document-title'
import { routes } from '../../router/routes'
import { pollingInterval } from '../../store/defaults'
import { useGetSomethingQuery } from '../../store/radix-api'
import { withRouteParams } from '../../utils/router'
import { routeWithParams } from '../../utils/string'

type Props = { appName: string; envName: string }

const SomethingPage = (props: Props) => {
  const { appName, envName } = props
  const { data, ...state } = useGetSomethingQuery({ appName, envName }, { skip: !appName, pollingInterval })

  return (
    <>
      <DocumentTitle title={`${envName} something`} />
      <Breadcrumb
        links={[
          { label: appName, to: routeWithParams(routes.app, { appName }) },
          { label: envName, to: routeWithParams(routes.appEnvironment, { appName, envName }) },
          { label: 'Something' },
        ]}
      />
      <AsyncResource asyncState={state}>{data && <SomethingView data={data} />}</AsyncResource>
    </>
  )
}

export default withRouteParams(SomethingPage)
```

- `withRouteParams` injects URL params as props; keep the inner component
  pure so it is testable without a router.
- Pages inside an application use `ApplicationLayout` automatically when
  nested under the `app` node.
- Top-level pages without params (see `SupportPage`) use the
  `o-layout-single` wrapper and may use a named export.
- Keep data-fetching in the page; pass data down to presentational
  components so those can live in `src/components` with stories.

## 2. Register the route

In `src/router/routes.ts`, add a node to `routeTree` at the right depth:

```ts
{ key: 'appEnvironmentSomething', path: 'something', Component: SomethingPage },
```

- `key` must be unique; it becomes `routes.appEnvironmentSomething`.
- `path` is **relative** to the parent node. Params use `:name`.
- Use `index:` instead of `Component:` when the node also has `children`
  and the page should render at the parent's own path.
- Import the page at the top of the file (default export for pages that are
  nested; named for simple top-level ones, matching existing imports).

TypeScript will now accept `routes.appEnvironmentSomething` everywhere; a
typo in the key is a compile error.

## 3. Link to it

Build URLs with `routeWithParams(routes.<key>, { … })`, or add a
`get…Url(appName, …)` helper to `src/utils/routing.ts` if the link is used
from several places. Never concatenate path strings.

Add navigation where users will expect it (tabs in `ApplicationLayout`,
a card/list link, the breadcrumb of child pages).

## 4. Verify

```
npm run lint
npm run test:no-watch
npm run dev   # open http://localhost:3000/<path> and check title, breadcrumb, back navigation
```

Mention the new URL in the PR and add a screenshot.
