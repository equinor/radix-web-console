import { Button } from '@equinor/eds-core-react'
import { Link, useParams } from 'react-router'
import AsyncResource from '../../components/async-resource/async-resource'
import { Banner } from '../../components/banner/Banner'
import { routes } from '../../router/routes'
import type { JobSummary } from '../../store/radix-api'
import { useGetApplicationQuery } from '../../store/radix-api'
import { dataSorter, sortCompareDate } from '../../utils/sort-utils'
import { toRegistrationFormValues } from './CreateApplicationPage.utils'
import { CreateApplicationWizard } from './components/create-application-wizard/CreateApplicationWizard'
import type { RegistrationFormValues } from './components/register-application-form/RegisterApplicationForm.types'
import { APPLY_CONFIG_STEP_INDEX } from './createApplicationPage.const'
import styles from './createApplicationPage.module.css'

function getLatestPipelineJob(jobs?: ReadonlyArray<JobSummary>): JobSummary | undefined {
  return dataSorter(jobs, [(left, right) => sortCompareDate(left.created, right.created, 'descending')])[0]
}

const INITIAL_REGISTRATION: RegistrationFormValues = {
  name: '',
  repository: '',
  configBranch: 'main',
  radixConfigFullName: 'radixconfig.yaml',
  configurationItem: undefined,
  adGroups: [],
  adUsers: [],
}

export const CreateApplicationPage = () => {
  const { appName } = useParams<{ appName?: string }>()

  const { currentData: application, ...applicationState } = useGetApplicationQuery(
    { appName: appName ?? '' },
    { skip: !appName }
  )

  // An existing app arrives from ApplicationLayout to finish setup, so resume at Apply Config
  const initialRegistration = application?.registration
    ? toRegistrationFormValues(application.registration)
    : INITIAL_REGISTRATION
  const initialStep = appName ? APPLY_CONFIG_STEP_INDEX : 0

  // If there are any pre-existing apply-config jobs, get the latest one
  const initialApplyConfigJob = getLatestPipelineJob(
    application?.jobs?.filter((job) => job.pipeline === 'apply-config')
  )

  return (
    <div className={styles.bg}>
      <div className={styles.centeredLayout}>
        <AsyncResource asyncState={applicationState}>
          {!appName || application?.userIsAdmin ? (
            <CreateApplicationWizard
              key={appName}
              initialRegistration={initialRegistration}
              initialStep={initialStep}
              isRegistered={Boolean(appName)}
              initialApplyJob={initialApplyConfigJob}
            />
          ) : (
            application && <ReadOnlyAccessBanner />
          )}
        </AsyncResource>
      </div>
    </div>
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
