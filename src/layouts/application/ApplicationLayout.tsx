import { Button, Icon, Typography } from '@equinor/eds-core-react'
import { arrow_forward } from '@equinor/eds-icons'
import clsx from 'clsx'
import { Outlet } from 'react-router'
import { Banner } from '../../components/banner/Banner'
import { DocumentTitle } from '../../components/document-title'
import { LayoutApp } from '../../components/layout-app'
import { hasAppliedRadixConfig } from '../../domain/radix-config/radixConfig.utils'
import { routes } from '../../router/routes'
import { pollingInterval } from '../../store/defaults'
import { useGetApplicationQuery } from '../../store/radix-api'
import { withRouteParams } from '../../utils/router'
import { routeWithParams } from '../../utils/string'
import styles from './applicationLayout.module.css'

export function ApplicationLayout({ appName }: { appName: string }) {
  const { data: application, isSuccess } = useGetApplicationQuery({ appName }, { pollingInterval })

  const isAppliedRadixConfig = application ? hasAppliedRadixConfig(application) : undefined

  return (
    <LayoutApp appName={appName}>
      <DocumentTitle title={appName} />
      <div className="o-layout-constrained">
        {isSuccess && !application?.userIsAdmin && (
          <Banner variant="warning">
            <Typography>You have read-only access to this application.</Typography>
          </Banner>
        )}

        {isAppliedRadixConfig === false && (
          <div className={clsx('grid grid--gap-medium', styles.applicationSetup)}>
            <Typography variant="h1">Finish setting up your application</Typography>
            <Typography>
              Your application is registered, but its configuration has not been applied yet. Complete setup to create
              your environments and start building and deploying.
            </Typography>
            <Typography>The setup page opens at "Apply Config". You can return to earlier steps if needed.</Typography>
            <div>
              <Button href={routeWithParams(routes.createApplication, { appName })}>
                Continue with application setup
                <Icon data={arrow_forward} />
              </Button>
            </div>
          </div>
        )}

        {isAppliedRadixConfig && <Outlet />}
      </div>
    </LayoutApp>
  )
}

export default withRouteParams(ApplicationLayout)
