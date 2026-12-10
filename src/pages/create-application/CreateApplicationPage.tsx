import { Button } from '@equinor/eds-core-react'
import { Link, useParams } from 'react-router'
import AsyncResource from '../../components/async-resource/async-resource'
import { Banner } from '../../components/banner/Banner'
import { routes } from '../../router/routes'
import type { JobSummary } from '../../store/radix-api'
import { useGetApplicationQuery } from '../../store/radix-api'
import { dataSorter, sortCompareDate } from '../../utils/sort-utils'
import { CreateApplicationWizard } from './components/create-application-wizard/CreateApplicationWizard'
import styles from './createApplicationPage.module.css'
import { toRegistrationFormValues } from './createApplicationPage.utils'

function getLatestPipelineJob(jobs?: ReadonlyArray<JobSummary>): JobSummary | undefined {
  return dataSorter(jobs, [(left, right) => sortCompareDate(left.created, right.created, 'descending')])[0]
}

export const CreateApplicationPage = () => {
  const { appName } = useParams<{ appName?: string }>()

  const { currentData: application, ...applicationState } = useGetApplicationQuery(
    { appName: appName ?? '' },
    { skip: !appName }
  )

  const existingRegistration = application?.registration
    ? toRegistrationFormValues(application.registration)
    : undefined

  // If there are any pre-existing apply-config jobs, get the latest one
  const initialApplyConfigJob = getLatestPipelineJob(
    application?.jobs?.filter((job) => job.pipeline === 'apply-config')
  )

  const isCreatingNewApplication = !appName
  const isAdminOfExistingApplication = Boolean(appName && application?.userIsAdmin)
  const isMissingExistingRegistration = isAdminOfExistingApplication && !existingRegistration
  const canShowWizard = isCreatingNewApplication || (isAdminOfExistingApplication && Boolean(existingRegistration))
  const hasReadOnlyAccess = Boolean(application && !application.userIsAdmin)

  return (
    <div className={styles.bg}>
      <div className={styles.centeredLayout}>
        <AsyncResource asyncState={applicationState}>
          {isMissingExistingRegistration && (
            <Banner variant="danger">
              <Banner.Message>Could not load the application registration.</Banner.Message>
            </Banner>
          )}
          {canShowWizard && (
            <CreateApplicationWizard
              key={appName}
              existingRegistration={existingRegistration}
              existingApplyConfigJob={initialApplyConfigJob}
            />
          )}

          {hasReadOnlyAccess && <ReadOnlyAccessBanner />}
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
