import { Button } from '@equinor/eds-core-react'
import { StatusCodes } from 'http-status-codes'
import { Link } from 'react-router'
import AsyncResource from '../../../components/async-resource/async-resource'
import { Banner } from '../../../components/banner/Banner'
import { usePollQueryUntil } from '../../../hooks/usePollQueryUntil'
import { routes } from '../../../router/routes'
import { radixApi } from '../../../store/radix-api'
import { getFetchErrorCode } from '../../../store/utils/parse-errors'
import { REGISTRATION_AVAILABILITY_TIMEOUT_MS, REGISTRATION_POLL_INTERVAL_MS } from '../createApplication.const'
import { getLatestApplyConfigJob, toRegistrationFormValues } from '../createApplication.utils'
import { useSetupNavigation } from '../hooks/useSetupNavigation'
import { ApplicationSetupLayout } from './ApplicationSetupLayout'
import { RegisteredApplicationSetup } from './RegisteredApplicationSetup'

interface ExistingApplicationSetupProps {
  readonly appName: string
}

/**
 * When an application has been registered, but the setup isnt complete,
 * this component renders the wizard to complete the setup.
 */
export const ExistingApplicationSetup = (props: ExistingApplicationSetupProps) => {
  const { appName } = props
  const navigation = useSetupNavigation({ mode: 'waiting' })

  // Poll the application state until the registration data is available.
  // Backend uses some time to populate the registration data, so we poll until it's available.
  const { query, asyncState, hasTimedOut } = usePollQueryUntil(
    radixApi.endpoints.getApplication,
    { appName },
    {
      intervalMs: REGISTRATION_POLL_INTERVAL_MS,
      isReady: (data) => Boolean(data.registration),
      errorGracePeriod: {
        timeoutMs: REGISTRATION_AVAILABILITY_TIMEOUT_MS,
        resetKey: appName,
        isExpectedError: (error) => getFetchErrorCode(error) === StatusCodes.FORBIDDEN,
      },
    }
  )

  const { currentData: application } = query

  const existingRegistration = application?.registration
    ? toRegistrationFormValues(application.registration)
    : undefined
  const initialApplyConfigJob = getLatestApplyConfigJob(application?.jobs)
  const isWaitingForRegistration = Boolean(application?.userIsAdmin && !existingRegistration && !hasTimedOut)
  const setupAsyncState = {
    ...asyncState,
    isLoading: asyncState.isLoading || (isWaitingForRegistration && !asyncState.isError),
  }

  // Other hooks refresh the same cache entry (confirmation polling, refresh after mutations). Once the registration
  // is loaded the wizard must stay mounted through their failures, so only the initial load can block on an error.
  if (application?.userIsAdmin && existingRegistration) {
    return (
      <RegisteredApplicationSetup
        key={appName}
        existingRegistration={existingRegistration}
        existingApplyConfigJob={initialApplyConfigJob}
      />
    )
  }

  return (
    <ApplicationSetupLayout navigation={navigation}>
      <AsyncResource asyncState={setupAsyncState}>
        {application?.userIsAdmin && !existingRegistration && (
          <Banner variant="danger">
            <Banner.Message>Could not load the application registration.</Banner.Message>
          </Banner>
        )}
        {application && !application.userIsAdmin && <ReadOnlyAccessBanner />}
      </AsyncResource>
    </ApplicationSetupLayout>
  )
}

const ReadOnlyAccessBanner = () => (
  <>
    <Banner>
      <Banner.Title>Read-only access</Banner.Title>
      <Banner.Message>
        You do not have the necessary permissions to complete the setup for this application. Contact an application
        administrator to complete setup
      </Banner.Message>
    </Banner>
    <Button as={Link} to={routes.apps} variant="ghost">
      Return to all applications
    </Button>
  </>
)
