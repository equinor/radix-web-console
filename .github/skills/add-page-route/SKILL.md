---
name: add-page-route
description: Add a new page and route to the Radix Web Console (route tree entry, page folder, params, breadcrumb, document title, links). Use when asked to add a page, screen, view or route.
argument-hint: "<page name> <url path> [parent route key]"
---

# Add a page and route

Routing is a single typed tree in `src/router/routes.ts`; React Router
config and the `routes.<key>` URL map are derived from it (`AGENTS.md` →
Architecture notes). Never hand-write paths or edit `src/router/router.tsx`
for ordinary pages.

## 1. Create the page

```
src/pages/<kebab-name>/
  <PascalName>Page.tsx
  <camelName>Page.module.css      only if needed
  components/                     page-local components (no stories)
```

Skeleton for a route with params — copy the shape of an existing page such
as `src/pages/environments/EnvironmentsPage.tsx`:

```tsx
import AsyncResource from '../../components/async-resource/async-resource'
import { Breadcrumb } from '../../components/breadcrumb'
import { DocumentTitle } from '../../components/document-title'
import { routes } from '../../router/routes'
import { pollingInterval } from '../../store/defaults'
import { useGetSomethingQuery } from '../../store/radix-api'
import { withRouteParams } from '../../utils/router'
import { routeWithParams } from '../../utils/string'

interface Props {
  readonly appName: string
  readonly envName: string
}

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
- Pages nested under the `app` node get `ApplicationLayout` automatically.
- Top-level pages without params (see `SupportPage`) use the
  `o-layout-single` wrapper and may use a named export.
- Keep data-fetching in the page; pass data down so presentational parts can
  live in `src/components` with stories.

## 2. Register the route

Add a node to `routeTree` in `src/router/routes.ts` at the right depth:

```ts
{ key: 'appEnvironmentSomething', path: 'something', Component: SomethingPage },
```

- `key` is unique and becomes `routes.appEnvironmentSomething`.
- `path` is **relative** to the parent node; params use `:name`.
- Use `index:` instead of `Component:` when the node also has `children`
  and should render at the parent's own path.
- Match the import style of neighbouring pages in that file.

## 3. Link to it

`routeWithParams(routes.<key>, { … })`, or add a `get…Url()` helper to
`src/utils/routing.ts` if the link is used from several places. Add
navigation where users will expect it (layout tabs, list/card links,
breadcrumbs of child pages).

## 4. Verify

Run the definition of done from `AGENTS.md`, then `npm run dev` and open
`http://localhost:3000/<path>`: check title, breadcrumb and back navigation.
Mention the new URL in the PR hand-over and leave a TODO for a screenshot.
