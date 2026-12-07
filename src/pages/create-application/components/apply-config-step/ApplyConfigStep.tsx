import { Button, Icon, Typography } from '@equinor/eds-core-react'
import { external_link } from '@equinor/eds-icons'
import { Link } from 'react-router'
import { Banner } from '../../../../components/banner/Banner'
import { LoadingButton } from '../../../../components/button/loading-button'
import { externalUrls } from '../../../../externalUrls'
import { routes } from '../../../../router/routes'
import { routeWithParams } from '../../../../utils/string'
import type { useApplyConfigJob } from '../../hooks/useApplyConfigJob'
import { RadixConfigSource } from '../radix-config-source/RadixConfigSource'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'
import { ApplyConfigLog } from './ApplyConfigLog'
import { ApplyConfigSuccess } from './ApplyConfigSuccess'
import styles from './applyConfigStep.module.css'

interface ApplyConfigStepProps {
  readonly registration: Pick<RegistrationFormValues, 'name' | 'repository' | 'configBranch' | 'radixConfigFullName'>
  readonly applyConfig: ReturnType<typeof useApplyConfigJob>
}

export const ApplyConfigStep = (props: ApplyConfigStepProps) => {
  const { registration, applyConfig } = props
  const { status, latestJob, applyErrorMessage, jobErrorMessage, isApplying, isTrackingSubmittedJob } = applyConfig

  const latestJobFailed = latestJob && status === 'failed'

  if (status === 'succeeded') {
    return <ApplyConfigSuccess registration={registration} />
  }

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <Typography className={styles.bodyText}>
          Radix has not read your config file yet. Applying it creates your environments so you can start building and
          deploying.
        </Typography>
      </header>

      <RadixConfigSource registration={registration} />

      <Typography className={styles.bodyText}>
        Radix needs the deploy key in your repository to read the config. If you haven't added it yet, you'll find it on
        the{' '}
        <Typography as={Link} to={routeWithParams(routes.appConfig, { appName: registration.name })} link>
          Configuration page
        </Typography>
        .
      </Typography>

      {latestJob && status === 'in-progress' && (
        <Banner>
          <Banner.Title>Applying your Radix config…</Banner.Title>
          <Banner.Message>
            Apply config is running.
            {!isTrackingSubmittedJob && ' Refresh the page to check its current status.'}
          </Banner.Message>
        </Banner>
      )}

      {latestJobFailed && (
        <>
          <Banner variant="danger">
            <Banner.Title>Your Radix config could not be applied</Banner.Title>
            <Banner.Message>
              Check the execution log below for error details. Fix the issue, then apply the config again.
            </Banner.Message>
          </Banner>

          <div className={styles.commonIssues}>
            <Typography variant="body_short_bold" className={styles.title}>
              Common issues
            </Typography>
            <ul>
              <li>
                <Typography variant="body_short_bold">Deploy key is missing or has no repository access</Typography>
                <Typography variant="body_short">
                  Check that the Radix deploy key is added to your repository and has read access.
                </Typography>
              </li>
              <li>
                <Typography variant="body_short_bold">Syntax errors in the Radix config file.</Typography>
                <Typography variant="body_short">
                  Check that radixconfig.yaml exists on main and contains a valid Radix configuration.{' '}
                </Typography>
              </li>
            </ul>
          </div>

          <ApplyConfigLog appName={registration.name} jobName={latestJob.name} />
        </>
      )}

      {applyErrorMessage && (
        <Typography color="danger" role="alert">
          Could not start the pipeline job. {applyErrorMessage}
        </Typography>
      )}
      {jobErrorMessage && (
        <Typography color="danger" role="alert">
          Could not retrieve the pipeline job status. {jobErrorMessage}
        </Typography>
      )}

      <div className={styles.actions}>
        <LoadingButton onClick={applyConfig.applyConfig} disabled={isApplying || status === 'in-progress'}>
          {status === 'failed' ? 'Apply config again' : 'Apply config'}
        </LoadingButton>

        <Button variant="ghost" href={externalUrls.referenceRadixConfig} target="_blank" rel="noopener noreferrer">
          Radix config reference
          <Icon data={external_link} size={16} />
        </Button>
      </div>
    </div>
  )
}
