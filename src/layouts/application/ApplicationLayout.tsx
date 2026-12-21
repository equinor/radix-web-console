import { Button, Icon, Typography } from '@equinor/eds-core-react'
import { arrow_forward } from '@equinor/eds-icons'
import clsx from 'clsx'
import { Link, Outlet } from 'react-router'
import AsyncResource from '../../components/async-resource/async-resource'
import { Banner } from '../../components/banner/Banner'
import { DeleteApplicationButton } from '../../components/delete-application-button/DeleteApplicationButton'
import { DocumentTitle } from '../../components/document-title'
import { LayoutApp } from '../../components/layout-app'
import { hasAppliedRadixConfig } from '../../domain/radix-config/radixConfig.utils'
import { SETUP_STEP_IDS } from '../../pages/create-application/createApplication.const'
import { routes } from '../../router/routes'
import { pollingInterval } from '../../store/defaults'
import { useGetApplicationQuery } from '../../store/radix-api'
import { withRouteParams } from '../../utils/router'
import { routeWithParams } from '../../utils/string'
import styles from './applicationLayout.module.css'

interface ApplicationLayoutProps {
  readonly appName: string
}

/**
 * Common layout for a single application.
 * Will only render child pages if the application's Radix configuration has been applied.
 */
export function ApplicationLayout({ appName }: ApplicationLayoutProps) {
  const { currentData: application, ...applicationState } = useGetApplicationQuery(
    { appName },
    { pollingInterval, refetchOnMountOrArgChange: true }
  )

  // A failed background poll must not unmount the child page and its local state; only the initial load can block
  const layoutAsyncState = {
    error: applicationState.error,
    isLoading: applicationState.isLoading,
    isError: applicationState.isError && !application,
  }

  const isAppliedRadixConfig = application ? hasAppliedRadixConfig(application) : undefined
  const setupIncompleteAdminView = application?.userIsAdmin && isAppliedRadixConfig === false
  const setupIncompleteUserView = !application?.userIsAdmin && isAppliedRadixConfig === false

  return (
    <LayoutApp appName={appName}>
      <DocumentTitle title={appName} />
      <div className="o-layout-constrained">
        <AsyncResource asyncState={layoutAsyncState}>
          {application && !application.userIsAdmin && (
            <Banner variant="warning">
              <Typography>You have read-only access to this application.</Typography>
            </Banner>
          )}

          {setupIncompleteAdminView && (
            <div className={clsx('grid grid--gap-medium', styles.applicationSetup)}>
              <Typography variant="h1">Finish setting up your application</Typography>
              <Typography>
                Your application is registered, but its configuration has not been applied yet. Complete setup to create
                your environments and start building and deploying.
              </Typography>
              <Typography>
                The setup page opens at "Apply Config". You can return to earlier steps if needed.
              </Typography>
              <div>
                <Button
                  to={routeWithParams(routes.createApplication, { appName }, { step: SETUP_STEP_IDS.applyConfig })}
                  as={Link}
                >
                  Continue with application setup
                  <Icon data={arrow_forward} />
                </Button>
              </div>
              <div>
                <DeleteApplicationButton appName={appName} />
              </div>
            </div>
          )}

          {setupIncompleteUserView && (
            <Typography>
              This application has not been set up yet. Contact an application administrator to complete setup.
            </Typography>
          )}

          {isAppliedRadixConfig && <Outlet />}
        </AsyncResource>
      </div>
    </LayoutApp>
  )
}

export default withRouteParams(ApplicationLayout)
