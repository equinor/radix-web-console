import { Button, CircularProgress, Icon, Typography } from '@equinor/eds-core-react'
import { external_link } from '@equinor/eds-icons'
import { Banner } from '../../../../components/banner/Banner'
import { LoadingButton } from '../../../../components/button/loading-button'
import { externalUrls } from '../../../../externalUrls'
import type { useApplyConfigJob } from '../../hooks/useApplyConfigJob'
import { RadixConfigSource } from '../radix-config-source/RadixConfigSource'
import type { RegistrationFormValues } from '../register-application-form/RegisterApplicationForm.types'
import { ApplyConfigLog } from './ApplyConfigLog'
import { ApplyConfigSuccess } from './ApplyConfigSuccess'
import styles from './applyConfigStep.module.css'

interface ApplyConfigStepProps {
  readonly registration: Pick<RegistrationFormValues, 'name' | 'repository' | 'configBranch' | 'radixConfigFullName'>
  readonly applyConfig: ReturnType<typeof useApplyConfigJob>
  readonly isSetupComplete: boolean
  readonly applicationErrorMessage?: string
}

export const ApplyConfigStep = (props: ApplyConfigStepProps) => {
  const { registration, applyConfig, isSetupComplete, applicationErrorMessage } = props
  const { latestJob, applyErrorMessage, jobErrorMessage, isApplying, status } = applyConfig

  const latestJobFailed = latestJob && status === 'failed'

  if (isSetupComplete) {
    return <ApplyConfigSuccess registration={registration} />
  }

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <Typography className={styles.bodyText}>
          Apply your config file to create your environments so you can start building and deploying.
        </Typography>
      </header>

      <RadixConfigSource registration={registration} />

      <Typography className={styles.bodyText}>
        Radix needs the deploy key in your repository to read the config. If you haven't added it yet, you can find it
        in the previous steps.
      </Typography>

      {latestJob && status === 'in-progress' && (
        <Banner>
          <Banner.Title>Applying your Radix config…</Banner.Title>
          <Banner.Message>
            <CircularProgress size={24} style={{ marginRight: '8px' }} />
            Radix is reading your configuration and setting up your environments. This may take a moment.{' '}
          </Banner.Message>
        </Banner>
      )}

      {status === 'succeeded' && (
        <Banner>
          <Banner.Title>Config job completed</Banner.Title>
          <Banner.Message>
            Waiting for your application environments to become available. You can try applying the config again if they
            do not appear.
          </Banner.Message>
        </Banner>
      )}

      {latestJob && status === 'stopped' && (
        <Banner variant="warning">
          <Banner.Title>Applying your Radix config was stopped</Banner.Title>
          <Banner.Message>
            The job was stopped. You can try applying the config again if you wish to continue.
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
                  Check that the Radix config file exists on the configured branch and contains a valid Radix
                  configuration.{' '}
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
      {applicationErrorMessage && (
        <Typography color="danger" role="alert">
          Could not retrieve the application. {applicationErrorMessage}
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
