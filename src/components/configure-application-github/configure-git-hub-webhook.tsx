import { CircularProgress, List, Typography } from '@equinor/eds-core-react'
import type { ApplicationRegistration, DeployKeyAndSecret } from '../../store/radix-api'
import { configVariables } from '../../utils/config'
import { CompactCopyButton } from '../compact-copy-button'
import { ExternalLink } from '../link/external-link'
import imageWebhook from './webhook02.png'

interface ConfigureGitHubWebhookProps {
  readonly repository: ApplicationRegistration['repository']
  readonly appName: ApplicationRegistration['name']
  readonly sharedSecret?: DeployKeyAndSecret['sharedSecret']
}

export const ConfigureGitHubWebhook = (props: ConfigureGitHubWebhookProps) => {
  const { repository, appName, sharedSecret } = props
  const radixZoneDNS = configVariables.RADIX_DNS_ZONE

  return (
    <div className="grid grid--gap-medium">
      <Typography>
        <strong>Optionally</strong> add a Webhook to GitHub, Radix will then be notified when new code is pushed to your
        repository and trigger a <em>build-deploy</em> job.
      </Typography>
      <div className="grid grid--gap-medium o-body-text">
        <List variant="numbered">
          <List.Item>
            Copy your <em>Payload URL</em>
            <code>{`https://api.${radixZoneDNS}/api/v1/webhooks/github?appName=${appName}`}</code>{' '}
            <CompactCopyButton content={`https://api.${radixZoneDNS}/api/v1/webhooks/github?appName=${appName}`} />
          </List.Item>
          <List.Item>
            Open the <ExternalLink href={`${repository}/settings/hooks/new`}>Add Webhook page</ExternalLink> and add
            your <em>Payload URL</em>.
          </List.Item>
          <List.Item>
            Choose <code>application/json</code> as Content type
          </List.Item>
          <List.Item>
            Set <em>Secret</em> to{' '}
            {sharedSecret ? (
              <>
                <code style={{ verticalAlign: 'middle', minWidth: '10em', minHeight: '1.5em' }}>{sharedSecret}</code>{' '}
                <CompactCopyButton content={sharedSecret} />
              </>
            ) : (
              <CircularProgress size={16} />
            )}
          </List.Item>
          <List.Item>Press "Add webhook"</List.Item>
        </List>
        <div className={'screenshot'}>
          <img alt="'Add webhook' steps on GitHub" src={imageWebhook} srcSet={`${imageWebhook} 2x`} />
        </div>
      </div>
    </div>
  )
}
