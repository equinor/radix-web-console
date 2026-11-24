import { Button, Icon, Typography } from '@equinor/eds-core-react'
import { external_link } from '@equinor/eds-icons'
import { Link } from 'react-router'
import { ApplyConfigButton } from '../../../components/apply-config-prompt/components/ApplyConfigButton'
import { RadixConfigSource } from '../../../components/apply-config-prompt/components/config-source/RadixConfigSource'
import { ApplyConfigStatusBanner } from '../../../components/apply-config-prompt/components/panel/ApplyConfigStatusBanner'
import { externalUrls } from '../../../externalUrls'
import styles from './applyConfigStep.module.css'

interface ApplyConfigStepProps {
  application: {
    name: string
    registration: string
  }
  status: string
  latestJob: any
  applyErrorMessage?: string
  isApplying: boolean
  onApplyConfig: () => void
  configurationPageUrl: string
}
export const ApplyConfigStep = ({
  application,
  status,
  latestJob,
  applyErrorMessage,
  isApplying,
  onApplyConfig,
  configurationPageUrl,
}: ApplyConfigStepProps) => {
  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <Typography className={styles.bodyText}>
          Radix has not read your config file yet. Applying it creates your environments so you can start building and
          deploying.
        </Typography>
      </header>

      <RadixConfigSource registration={application.registration} />

      <Typography className={styles.bodyText}>
        Radix needs the deploy key in your repository to read the config. If you haven't added it yet, you'll find it on
        the{' '}
        <Typography as={Link} to={configurationPageUrl} link>
          Configuration page
        </Typography>
        .
      </Typography>

      <ApplyConfigStatusBanner appName={application.name} status={status} latestJob={latestJob} />

      {applyErrorMessage && (
        <Typography color="danger" role="alert">
          Could not start the pipeline job. {applyErrorMessage}
        </Typography>
      )}

      <div className={styles.actions}>
        {status !== 'in-progress' && (
          <ApplyConfigButton onClick={onApplyConfig} isApplying={isApplying} isRetry={status === 'failed'} />
        )}

        <Button variant="ghost" href={externalUrls.referenceRadixConfig} target="_blank" rel="noopener noreferrer">
          Radix config reference
          <Icon data={external_link} size={16} />
        </Button>
      </div>
    </div>
  )
}
