import { Button, Icon, Typography } from '@equinor/eds-core-react'
import { external_link } from '@equinor/eds-icons'
import { Link } from 'react-router'
import { ApplyConfigButton } from '../../../components/apply-config-prompt/components/ApplyConfigButton'
import { RadixConfigSource } from '../../../components/apply-config-prompt/components/config-source/RadixConfigSource'
import { Banner } from '../../../components/banner/Banner'
import { PipelineJobLink } from '../../../components/link/PipelineJobLink'
import { externalUrls } from '../../../externalUrls'
import { routes } from '../../../router/routes'
import { routeWithParams } from '../../../utils/string'
import type { useApplyConfigJob } from '../hooks/useApplyConfigJob'
import styles from './applyConfigStep.module.css'
import type { RegistrationFormValues } from './register-application-form/RegisterApplicationForm.types'

interface ApplyConfigStepProps {
  registration: Pick<RegistrationFormValues, 'name' | 'repository' | 'configBranch' | 'radixConfigFullName'>
  applyConfig: Omit<ReturnType<typeof useApplyConfigJob>, 'isApplySucceeded'>
}
export const ApplyConfigStep = (props: ApplyConfigStepProps) => {
  const { registration, applyConfig } = props
  const {
    status,
    latestJob,
    applyErrorMessage,
    jobErrorMessage,
    isApplying,
    isTrackingSubmittedJob,
  } = applyConfig

  if (status === 'succeeded') {
    return (
      <div className={styles.panel}>
        <Banner variant="success">
          <Banner.Title>Radix config applied successfully</Banner.Title>
          <Banner.Message>Your application setup is complete.</Banner.Message>
        </Banner>
        <Button as={Link} to={routeWithParams(routes.app, { appName: registration.name })}>
          Go to application
        </Button>
      </div>
    )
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
            Pipeline job <PipelineJobLink appName={registration.name} job={latestJob} /> is running.
            {!isTrackingSubmittedJob && ' Refresh the page to check its current status.'}
          </Banner.Message>
        </Banner>
      )}

      {latestJob && status === 'failed' && (
        <>
          <Banner variant="danger">
            <Banner.Title>Your Radix config could not be applied</Banner.Title>
            <Banner.Message>
              Check the execution log below for error details. Fix the issue, then apply the config again.
            </Banner.Message>
          </Banner>
          <div>
            <Typography>Common issues</Typography>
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
        <ApplyConfigButton
          onClick={applyConfig.applyConfig}
          isApplying={isApplying || status === 'in-progress'}
          isRetry={status === 'failed'}
        />

        <Button variant="ghost" href={externalUrls.referenceRadixConfig} target="_blank" rel="noopener noreferrer">
          Radix config reference
          <Icon data={external_link} size={16} />
        </Button>
      </div>
    </div>
  )
}
